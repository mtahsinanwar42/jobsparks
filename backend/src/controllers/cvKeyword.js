import asyncHandler from "express-async-handler";
import { sequelize } from "../config/db.js";
import { initModels } from "../models/index.js";
import { createFileService } from "../services/file.js";
import { createCvKeywordService } from "../services/cvKeyword.js";

const { CvKeyword, User, File } = initModels(sequelize);
const fileService = createFileService({ File });
const cvKeywordService = createCvKeywordService({ CvKeyword, User, fileService });

// @desc    List keywords for logged-in user
// @route   GET /api/v1/cv/keywords
// @access  Private
export const getKeywords = asyncHandler(async (req, res) => {
  return res.status(200).json(res.advancedResults);
});

// @desc    Replace all keywords for logged-in user (validate all → delete all → insert)
// @route   PUT /api/v1/cv/keywords
// @access  Private
export const replaceKeywords = asyncHandler(async (req, res) => {
  const keywords = await cvKeywordService.replaceKeywords(req.user.id, req.body);

  return res.status(200).json({
    success: true,
    data: keywords,
  });
});

// @desc    Delete all keywords for logged-in user
// @route   DELETE /api/v1/cv/keywords
// @access  Private
export const deleteAllKeywords = asyncHandler(async (req, res) => {
  const result = await cvKeywordService.deleteAllKeywords(req.user.id);

  return res.status(200).json({
    success: true,
    data: result,
  });
});

// @desc    Extract keywords from logged-in user CV
// @route   POST /api/v1/cv/keywords-extraction
// @access  Private
export const extractKeywords = asyncHandler(async (req, res) => {
  const result = await cvKeywordService.extractAndStoreKeywords(req.user.id);

  return res.status(200).json({
    success: true,
    data: result,
  });
});
