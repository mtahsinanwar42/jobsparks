import express from "express";
import { authenticate } from "../middlewares/auth.js";
import { advancedResults } from "../middlewares/advancedResults.js";
import { initModels } from "../models/index.js";
import { sequelize } from "../config/db.js";
import {
  getKeywords,
  replaceKeywords,
  deleteAllKeywords,
  extractKeywords,
} from "../controllers/cvKeyword.js";

const router = express.Router();
const { CvKeyword } = initModels(sequelize);

router.use(authenticate);

router.use((req, _res, next) => {
  req.query.userId = String(req.user.id);
  next();
});

router
  .route("/keywords")
  .get(advancedResults(CvKeyword), getKeywords)
  .put(replaceKeywords)
  .delete(deleteAllKeywords);

router.route("/keywords-extraction").post(extractKeywords);

export default router;
