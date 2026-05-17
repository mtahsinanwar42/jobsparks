import asyncHandler from "express-async-handler";
import { sequelize } from "../config/db.js";
import { initModels } from "../models/index.js";
import { createRefDataService } from "../services/referenceData.js";
import { createJobService } from "../services/job.js";

const { Job, CvKeyword } = initModels(sequelize);
const refDataService = createRefDataService({});
const jobService = createJobService({ Job, CvKeyword, refDataService });

// @desc    Search LinkedIn jobs using CV keywords + filters
// @route   GET /api/v1/jobs/search
// @access  Private
export const searchJobs = asyncHandler(async (req, res) => {
  const results = await jobService.searchJobs(req.user.id, req.query);

  return res.status(200).json({
    success: true,
    count: results.length,
    data: results,
  });
});

// @desc    Save a job
// @route   POST /api/v1/jobs
// @access  Private
export const saveJob = asyncHandler(async (req, res) => {
  const job = await jobService.saveJob(req.user.id, req.body);

  return res.status(201).json({
    success: true,
    data: job,
  });
});

// @desc    List saved jobs (advancedResults)
// @route   GET /api/v1/jobs
// @access  Private
export const getSavedJobs = asyncHandler(async (req, res) => {
  return res.status(200).json(res.advancedResults);
});

// @desc    Get single saved job
// @route   GET /api/v1/jobs/:id
// @access  Private
export const getSavedJob = asyncHandler(async (req, res) => {
  const job = await jobService.getSavedJobById(req.user.id, req.params.id);

  return res.status(200).json({
    success: true,
    data: job,
  });
});

// @desc    Update saved job (notes, status)
// @route   PUT /api/v1/jobs/:id
// @access  Private
export const updateSavedJob = asyncHandler(async (req, res) => {
  const job = await jobService.updateSavedJob(req.user.id, req.params.id, req.body);

  return res.status(200).json({
    success: true,
    data: job,
  });
});

// @desc    Delete single saved job
// @route   DELETE /api/v1/jobs/:id
// @access  Private
export const deleteSavedJob = asyncHandler(async (req, res) => {
  await jobService.deleteSavedJob(req.user.id, req.params.id);

  return res.status(200).json({
    success: true,
    data: {},
  });
});

// @desc    Delete all saved jobs for logged-in user
// @route   DELETE /api/v1/jobs
// @access  Private
export const deleteAllSavedJobs = asyncHandler(async (req, res) => {
  const result = await jobService.deleteAllSavedJobs(req.user.id);

  return res.status(200).json({
    success: true,
    data: result,
  });
});
