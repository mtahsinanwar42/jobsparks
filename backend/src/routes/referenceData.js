import express from 'express';
import { getCountries, getJobSponsors } from '../controllers/referenceData.js';

const router = express.Router();

router
  .route('/countries')
  .get(getCountries);

router
  .route('/job-sponsors')
  .get(getJobSponsors);

export default router;
