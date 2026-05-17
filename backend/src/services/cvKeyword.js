import fs from "fs/promises";
import path from "path";
import ErrorResponse from "../utils/ErrorResponse.js";
import { extractTextFromBuffer } from "../utils/file.js";
import { CV_KEYWORD_CATEGORY, CV_KEYWORD_LISTS } from "../utils/constants.js";
import { isEmpty, isNotEmpty } from "../utils/string.js";

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matchKeywordsFromText(text) {
  const lower = text.toLowerCase();
  const seen = new Set();
  const matches = [];

  for (const lang of CV_KEYWORD_LISTS.LANGUAGES) {
    if (!seen.has(lang) && new RegExp(`\\b${escapeRegex(lang)}\\b`).test(lower)) {
      seen.add(lang);
      matches.push({ keyword: lang, category: CV_KEYWORD_CATEGORY.LANGUAGE });
    }
  }
  for (const tool of CV_KEYWORD_LISTS.TOOLS) {
    if (!seen.has(tool) && new RegExp(`\\b${escapeRegex(tool)}\\b`).test(lower)) {
      seen.add(tool);
      matches.push({ keyword: tool, category: CV_KEYWORD_CATEGORY.TOOL });
    }
  }
  for (const domain of CV_KEYWORD_LISTS.DOMAINS) {
    if (!seen.has(domain) && new RegExp(`\\b${escapeRegex(domain)}\\b`).test(lower)) {
      seen.add(domain);
      matches.push({ keyword: domain, category: CV_KEYWORD_CATEGORY.DOMAIN });
    }
  }

  return matches;
}

export function createCvKeywordService({ CvKeyword, User, fileService }) {
  if (!CvKeyword || !User || !fileService) {
    throw new Error("createCvKeywordService requires { CvKeyword, User, fileService }");
  }

  async function replaceKeywords(userId, items) {
    if (!Array.isArray(items) || items.length === 0) {
      throw new ErrorResponse(400, "Request body must be a non-empty array");
    }

    const validCategories = Object.values(CV_KEYWORD_CATEGORY);
    const seenInBatch = new Set();
    const normalized = [];

    for (const item of items) {
      const { keyword, category, score = 0 } = item;

      if (isEmpty(keyword)) {
        throw new ErrorResponse(400, "keyword is required for each item");
      }
      if (!validCategories.includes(category)) {
        throw new ErrorResponse(400, `category must be one of: ${validCategories.join(", ")}`);
      }
      const scoreNum = Number(score);
      if (!Number.isInteger(scoreNum) || scoreNum < 0 || scoreNum > 5) {
        throw new ErrorResponse(400, "score must be a non-negative integer between 0 to 5");
      }

      const kw = String(keyword).toLowerCase().trim();
      if (seenInBatch.has(kw)) {
        throw new ErrorResponse(400, `Duplicate keyword "${kw}" in request`);
      }
      seenInBatch.add(kw);
      normalized.push({ userId, keyword: kw, category, score: scoreNum });
    }

    await CvKeyword.destroy({ where: { userId } });
    return CvKeyword.bulkCreate(normalized, { returning: true });
  }

  async function deleteAllKeywords(userId) {
    const count = await CvKeyword.destroy({ where: { userId } });
    return { deleted: count };
  }

  async function extractAndStoreKeywords(userId) {
    const user = await User.findByPk(userId);
    if (!user?.cvFileId) {
      throw new ErrorResponse(
        400,
        "No CV file associated with your account. Upload a CV first via POST /api/v1/files/upload/cvs and update your profile."
      );
    }

    const file = await fileService.getFileById(user.cvFileId);
    if (!file) {
      throw new ErrorResponse(404, "CV file record not found");
    }

    const diskPath = path.resolve(file.storageKey);
    const fileBuffer = await fs.readFile(diskPath);

    const text = await extractTextFromBuffer(file.storageKey, fileBuffer, file.mimeType);
    const matches = matchKeywordsFromText(text);

    const keywords = matches.map(({ keyword, category }) => ({ userId, keyword, category, score: 0 }));

    await CvKeyword.bulkCreate(keywords, { ignoreDuplicates: true });

    return { extracted: keywords.length };
  }

  return {
    replaceKeywords,
    deleteAllKeywords,
    extractAndStoreKeywords,
  };
}
