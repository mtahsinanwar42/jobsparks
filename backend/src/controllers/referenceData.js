import asyncHandler from "express-async-handler";
import { createRefDataService } from "../services/referenceData.js";

const refDataService = createRefDataService({});

// @desc    Get countries
// @route   GET /api/v1/reference-data/countries
// @access  Public
export const getCountries = asyncHandler(async (req, res) => {
  const countries = await refDataService.getCountries();

  return res.status(200).json({
    success: true,
    data: countries,
  });
});

// @desc    Get IND recognised job sponsors (NL)
// @route   GET /api/v1/reference-data/job-sponsors
// @access  Public
export const getJobSponsors = asyncHandler(async (req, res) => {
  const sponsors = await refDataService.getJobSponsors();

  return res.status(200).json({
    success: true,
    count: sponsors.length,
    data: sponsors,
  });
});
