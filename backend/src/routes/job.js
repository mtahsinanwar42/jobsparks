import express from "express";
import { authenticate } from "../middlewares/auth.js";
import { advancedResults } from "../middlewares/advancedResults.js";
import { initModels } from "../models/index.js";
import { sequelize } from "../config/db.js";
import {
  searchJobs,
  saveJob,
  getSavedJobs,
  getSavedJob,
  updateSavedJob,
  deleteSavedJob,
  deleteAllSavedJobs,
} from "../controllers/job.js";

const router = express.Router();
const { Job } = initModels(sequelize);

router.use(authenticate);

// Inject savedBy so advancedResults on GET / only returns the logged-in user's jobs
router.use((req, _res, next) => {
  req.query.savedBy = String(req.user.id);
  next();
});

router.route("/search").get(searchJobs);

router
  .route("/")
  .get(advancedResults(Job), getSavedJobs)
  .post(saveJob)
  .delete(deleteAllSavedJobs);

router
  .route("/:id(\\d+)")
  .get(getSavedJob)
  .put(updateSavedJob)
  .delete(deleteSavedJob);

export default router;
