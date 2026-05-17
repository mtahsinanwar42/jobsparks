import express from "express";
import dotenv from "dotenv";
import colors from "colors";
import morgan from "morgan";
import path from "path";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import xss from "xss-clean";
import rateLimit from "express-rate-limit";
import hpp from "hpp";
import cors from "cors";

import { sequelize, connectDb } from "./config/db.js";
import { initModels } from "./models/index.js";
import { notFound, errorHandler } from "./middlewares/error.js";
import authRoutes from "./routes/auth.js";
import fileRoutes from "./routes/file.js";
import refDataRoutes from "./routes/referenceData.js";
import userRoutes from "./routes/user.js";
import cvKeywordRoutes from "./routes/cvKeyword.js";
import jobRoutes from "./routes/job.js";
import { initializeBaseData } from "./seeder/index.js";
import { createRefDataService } from "./services/referenceData.js";
import { createSchedulerService } from "./services/scheduler.js";

dotenv.config();

const app = express();
const __dirname = path.resolve();
const refDataService = createRefDataService({});

if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));

  app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
  });
}

app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.use(helmet());
app.use(xss());
app.use(hpp());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN?.split(",") || true,
    credentials: true,
  })
);

const limiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 1000,
});
app.use(limiter);

app.get("/health", async (req, res) => {
  try {
    await sequelize.authenticate();
    res.json({ status: "ok" });
  } catch (e) {
    res.status(503).json({ status: "down", error: "db_unreachable" });
  }
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/files', fileRoutes);
app.use('/api/v1/reference-data', refDataRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/cv', cvKeywordRoutes);
app.use('/api/v1/jobs', jobRoutes);

if (process.env.FILE_STORAGE_PATH) {
  const storageBaseAbs = path.resolve(__dirname, process.env.FILE_STORAGE_PATH);
  const publicDiskAbs = path.join(storageBaseAbs, "public");
  const publicUrlPrefix = process.env.FILE_STORAGE_PUBLIC_PATH || "/storage/public";

  app.use(publicUrlPrefix, express.static(publicDiskAbs));
}

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await connectDb();
    const models = initModels(sequelize);
    await initializeBaseData();

    await Promise.all([
      refDataService.getCountries(),
      refDataService.getJobSponsors(),
    ]);

    const schedulerService = createSchedulerService({ refDataService });
    schedulerService.start();

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);

    app.listen(PORT, () =>
      console.log(
        `Server running in ${process.env.NODE_ENV || "development"} on port ${PORT}`
          .cyan.underline
      )
    );
  } catch (err) {
    console.error("Failed to start server".red, err);
    shutdown();
  }
}

async function shutdown() {
  process.exit(0);
}

start();
