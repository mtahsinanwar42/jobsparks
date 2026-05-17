import ErrorResponse from "../utils/ErrorResponse.js";
import { CV_KEYWORD_DEFAULT_TOP_N, JOB_DEFAULT_LOCATION, JOB_DEFAULT_POSTED_AT_RANGE, JOB_STATUS } from "../utils/constants.js";
import { isEmpty, isNotEmpty, normalizeSponsorName } from "../utils/string.js";
import { serializeJob } from "../utils/serializers.js";
import { query as linkedInQuery } from "../helpers/linkedin.js";

function mapPostedAtRange(days) {
  const n = Number(days);
  if (!n || n < 1) return "";
  if (n <= 1) return "24hr";
  if (n <= 7) return "past week";
  return "past month";
}

function buildKeywordQuery(keywords, topN) {
  return [...keywords]
    .sort((a, b) => Number(b.score) - Number(a.score))
    .slice(0, topN)
    .map((k) => k.keyword)
    .join(" ");
}

function scoreJob(job, keywords) {
  const text = [job.position, job.company, job.location]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  let score = 0;
  for (const kw of keywords) {
    if (text.includes(String(kw.keyword).toLowerCase())) {
      score += Number(kw.score);
    }
  }
  return score;
}

function extractLinkedinJobId(jobUrl) {
  if (!jobUrl) return "";
  const match = jobUrl.match(/\/jobs\/view\/[^/?]+-(\d+)/);
  return match ? match[1] : jobUrl;
}

function getNormalizedSponsorSet(sponsors) {
  const set = new Set();
  for (const s of sponsors) {
    const n = normalizeSponsorName(s).toLowerCase();
    if (n) set.add(n);
  }
  return set;
}

function checkIsRegisteredSponsor(companyName, sponsorSet) {
  if (!companyName || !sponsorSet.size) return false;
  const normalized = normalizeSponsorName(companyName).toLowerCase();
  return normalized && sponsorSet.has(normalized);
}

export function createJobService({ Job, CvKeyword, refDataService }) {
  if (!Job || !CvKeyword || !refDataService) {
    throw new Error("createJobService requires { Job, CvKeyword, refDataService }");
  }

  async function searchJobs(userId, query) {
    const {
      location = JOB_DEFAULT_LOCATION,
      postedAtRange = JOB_DEFAULT_POSTED_AT_RANGE,
      title,
      company: companyFilter,
      registeredSponsor,
      remote,
      page = "1",
      sortBy = "relevant",
    } = query;

    const userKeywords = await CvKeyword.findAll({
      where: { userId },
      order: [["score", "DESC"]],
    });

    const searchKeyword = buildKeywordQuery(userKeywords, CV_KEYWORD_DEFAULT_TOP_N);

    if (isEmpty(searchKeyword)) {
      throw new ErrorResponse(
        400,
        "No CV keywords found. Add keywords first via POST /api/v1/cv/keywords or extract via POST /api/v1/cv/keywords-extraction"
      );
    }

    const apiParams = {
      keyword: searchKeyword,
      dateSincePosted: mapPostedAtRange(postedAtRange),
      remoteFilter: remote,
      page: String(page),
      sortBy,
    };

    if (isNotEmpty(location)) apiParams.location = location;

    for (const key of Object.keys(apiParams)) {
      if (apiParams[key] === "") delete apiParams[key];
    }

    let jobs;
    try {
      jobs = await linkedInQuery(apiParams);
    } catch (err) {
      throw new ErrorResponse(502, `LinkedIn job search failed: ${err.message}`);
    }

    const [sponsors, savedRows] = await Promise.all([
      refDataService.getJobSponsors(),
      Job.findAll({ where: { savedBy: userId }, attributes: ["linkedinJobId"] }),
    ]);

    const sponsorSet = getNormalizedSponsorSet(sponsors);
    const savedIds = new Set(savedRows.map((j) => j.linkedinJobId));

    let results = (jobs || []).map((job) => {
      const linkedinJobId = extractLinkedinJobId(job.jobUrl);
      return {
        linkedinJobId,
        title: job.position,
        company: job.company,
        location: job.location,
        postedAt: job.date,
        url: job.jobUrl,
        matchScore: scoreJob(job, userKeywords),
        isRegisteredSponsor: checkIsRegisteredSponsor(job.company, sponsorSet),
        isSaved: savedIds.has(linkedinJobId),
      };
    });

    if (isNotEmpty(title)) {
      const t = title.toLowerCase();
      results = results.filter((j) => j.title?.toLowerCase().includes(t));
    }
    if (isNotEmpty(companyFilter)) {
      const c = companyFilter.toLowerCase();
      results = results.filter((j) => j.company?.toLowerCase().includes(c));
    }
    if (registeredSponsor === "yes") {
      results = results.filter((j) => j.isRegisteredSponsor);
    }

    if (sortBy.toLowerCase() === "recent") {
      results.sort((a, b) => {
        const da = a.postedAt ? new Date(a.postedAt).getTime() : 0;
        const db = b.postedAt ? new Date(b.postedAt).getTime() : 0;
        if (db !== da) return db - da;
        return b.matchScore - a.matchScore;
      });
    } else {
      results.sort((a, b) => b.matchScore - a.matchScore);
    }

    return results;
  }

  async function saveJob(userId, payload) {
    const {
      linkedinJobId,
      title,
      company,
      location,
      url,
      notes,
      postedAt,
    } = payload;

    if (isEmpty(linkedinJobId)) throw new ErrorResponse(400, "linkedinJobId is required");
    if (isEmpty(title)) throw new ErrorResponse(400, "title is required");
    if (isEmpty(company)) throw new ErrorResponse(400, "company is required");
    if (isEmpty(location)) throw new ErrorResponse(400, "location is required");
    if (isEmpty(url)) throw new ErrorResponse(400, "url is required");

    const existing = await Job.findOne({ where: { savedBy: userId, linkedinJobId } });
    if (existing) {
      throw new ErrorResponse(400, `Job ${linkedinJobId} is already saved`);
    }

    const sponsors = await refDataService.getJobSponsors();
    const sponsorSet = getNormalizedSponsorSet(sponsors);
    const registeredSponsor = checkIsRegisteredSponsor(company, sponsorSet) ? 1 : 0;

    const job = await Job.create({
      linkedinJobId,
      title,
      company,
      location,
      url,
      notes: notes ?? null,
      registeredSponsor,
      savedBy: userId,
      postedAt: postedAt ? new Date(postedAt) : new Date(),
    });

    return serializeJob(job);
  }

  async function getSavedJobById(userId, id) {
    const job = await Job.findOne({ where: { id, savedBy: userId } });
    if (!job) throw new ErrorResponse(404, "Job not found");
    return serializeJob(job);
  }

  async function updateSavedJob(userId, id, payload) {
    const job = await Job.findOne({ where: { id, savedBy: userId } });
    if (!job) throw new ErrorResponse(404, "Job not found");

    const updates = {};

    if (payload.notes !== undefined) {
      updates.notes = payload.notes;
    }

    if (payload.status !== undefined) {
      const statusNum = Number(payload.status);
      if (!Object.values(JOB_STATUS).includes(statusNum)) {
        throw new ErrorResponse(
          400,
          `status must be one of: ${Object.values(JOB_STATUS).join(", ")}`
        );
      }
      updates.status = statusNum;
    }

    await job.update(updates);
    return serializeJob(job);
  }

  async function deleteSavedJob(userId, id) {
    const job = await Job.findOne({ where: { id, savedBy: userId } });
    if (!job) throw new ErrorResponse(404, "Job not found");
    await job.destroy();
  }

  async function deleteAllSavedJobs(userId) {
    const count = await Job.destroy({ where: { savedBy: userId } });
    return { deleted: count };
  }

  return {
    searchJobs,
    saveJob,
    getSavedJobById,
    updateSavedJob,
    deleteSavedJob,
    deleteAllSavedJobs,
  };
}
