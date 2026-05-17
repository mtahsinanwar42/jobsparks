import { load } from "cheerio";
import { getText } from "./http.js";
import randomUseragent from "random-useragent";

const DATE_SINCE_POSTED = Object.freeze({
  "past month": "r2592000",
  "past week": "r604800",
  "24hr": "r86400",
});

const REMOTE_FILTER = Object.freeze({
  "on-site": "1",
  "on site": "1",
  remote: "2",
  hybrid: "3",
});


function buildUrl(q) {
  const params = new URLSearchParams();

  if (q.keyword) params.append("keywords", q.keyword);
  if (q.location) params.append("location", q.location);

  const dateSince = DATE_SINCE_POSTED[q.dateSincePosted];
  if (dateSince) params.append("f_TPR", dateSince);

  const remote = REMOTE_FILTER[q.remoteFilter];
  if (remote) params.append("f_WT", remote);

  params.append("start", (q.page - 1) * 10); // LinkedIn uses 'start' param for pagination, with 10 results per page

  if (q.sortBy === "recent") params.append("sortBy", "DD");
  else if (q.sortBy === "relevant") params.append("sortBy", "R");

  const linkedInSearchUrlWithParams = `https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search?${params.toString()}`;
  console.log(`Built LinkedIn URL: ${linkedInSearchUrlWithParams}`);

  return linkedInSearchUrlWithParams;
}

function parseJobList(html) {
  try {
    const $ = load(html);
    return $("li")
      .map((_, el) => {
        try {
          const job = $(el);
          const position = job.find(".base-search-card__title").text().trim();
          const company = job.find(".base-search-card__subtitle").text().trim();
          if (!position || !company) return null;

          return {
            position,
            company,
            location: job.find(".job-search-card__location").text().trim(),
            date: job.find("time").attr("datetime") || "",
            salary:
              job.find(".job-search-card__salary-info").text().trim().replace(/\s+/g, " ") ||
              "Not specified",
            jobUrl: job.find(".base-card__full-link").attr("href") || "",
            companyLogo: job.find(".artdeco-entity-image").attr("data-delayed-url") || "",
            agoTime: job.find(".job-search-card__listdate").text().trim() || "",
          };
        } catch {
          return null;
        }
      })
      .get()
      .filter(Boolean);
  } catch {
    return [];
  }
}

async function fetchPage(q) {
  let html;
  const start = Date.now();
  try {
    html = await getText(buildUrl(q), {
      headers: {
        "User-Agent": randomUseragent.getRandom(),
        Accept: "application/json, text/javascript, */*; q=0.01",
        "Accept-Language": "en-US,en;q=0.9",
        "Accept-Encoding": "gzip, deflate, br",
        Referer: "https://www.linkedin.com/jobs",
        "X-Requested-With": "XMLHttpRequest",
        Connection: "keep-alive",
        "Sec-Fetch-Dest": "empty",
        "Sec-Fetch-Mode": "cors",
        "Sec-Fetch-Site": "same-origin",
        "Cache-Control": "no-cache",
        Pragma: "no-cache",
      },
      timeoutMs: 10_000,
    });
  } catch (err) {
    if (err.response?.status === 429) throw new Error("LinkedIn rate limit reached");
    throw err;
  }
  return parseJobList(html);
}

export async function query(queryObj) {
  const page = Number(queryObj.page);

  if (!page || page < 1) throw new Error("page must be >= 1");

  const q = {
    keyword: queryObj.keyword?.trim().replace(/\s+/g, "+") || "",
    location: queryObj.location?.trim().replace(/\s+/g, "+") || "",
    dateSincePosted: (queryObj.dateSincePosted || "").toLowerCase(),
    remoteFilter: (queryObj.remoteFilter || "").toLowerCase(),
    sortBy: queryObj.sortBy || "",
  };

  const [r1, r2, r3, r4, r5] = await Promise.all([
    fetchPage({ ...q, page: 2 * page - 1 }),
    fetchPage({ ...q, page: 2 * page }),
    fetchPage({ ...q, page: 2 * page + 1 }),
    fetchPage({ ...q, page: 2 * page + 2 }),
    fetchPage({ ...q, page: 2 * page + 3 }),
  ]);

  return [...r1, ...r2, ...r3, ...r4, ...r5];
}

export async function queryMultiple(queryObj, pages = [1]) {
  const results = await Promise.all(pages.map((page) => query({ ...queryObj, page })));
  return results.flat();
}
