import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import colors from "colors";
import { sequelize, connectDb } from "../config/db.js";
import { initModels } from "../models/index.js";
import { USER_ROLE, USER_STATUS, CV_KEYWORD_CATEGORY, JOB_STATUS } from "../utils/constants.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "../../..");
const seederDataDir = path.join(__dirname, "data");

const storageBaseDir = process.env.FILE_STORAGE_PATH || "./storage";
const normalizedStorageBase = storageBaseDir
  .replace(/\\/g, "/")
  .replace(/^\.\//, "")
  .replace(/^\/+/, "")
  .replace(/\/+$/, "");
const storageAbsRoot = path.resolve(projectRoot, storageBaseDir);
const ALLOWED_BUCKETS = new Set(["assets", "cvs", "profile_photos"]);

const { User, File, CvKeyword, Job } = initModels(sequelize);

export const ADMIN_USER_SEED = {
  firstName: "Admin",
  lastName: "User",
  phone: "+31616849000",
  email: "admin@jobsparks.org",
  password: "admin",
  roles: [USER_ROLE.ADMIN],
  status: USER_STATUS.ACTIVE,
  institution: "Eindhoven University of Technology",
  occupation: "Software Engineer",
  country: "Netherlands",
  linkedinUrl: "https://www.linkedin.com/in/admin/",
};

export async function initializeBaseData() {
  const existing = await User.findOne({ where: { email: ADMIN_USER_SEED.email } });
  if (!existing) {
    const [created] = await User.bulkCreate([ADMIN_USER_SEED], {
      individualHooks: true,
      returning: true,
    });
    return created;
  }
  return existing;
}

const users = [
  {
    firstName: "Alice",
    lastName: "Morgan",
    phone: "+31612340001",
    email: "user1@jobsparks.org",
    password: "user1",
    roles: [USER_ROLE.USER],
    status: USER_STATUS.ACTIVE,
    institution: "Delft University of Technology",
    occupation: "PhD Candidate",
    country: "Netherlands",
    linkedinUrl: "https://www.linkedin.com/in/alicemorgan/",
  },
  {
    firstName: "Bob",
    lastName: "Chen",
    phone: "+31612340002",
    email: "user2@jobsparks.org",
    password: "user2",
    roles: [USER_ROLE.USER],
    status: USER_STATUS.ACTIVE,
    institution: "ETH Zurich",
    occupation: "Research Assistant",
    country: "Switzerland",
    linkedinUrl: "https://www.linkedin.com/in/bobchen/",
  },
  {
    firstName: "Clara",
    lastName: "Silva",
    phone: "+31612340003",
    email: "user3@jobsparks.org",
    password: "user3",
    roles: [USER_ROLE.USER],
    status: USER_STATUS.ACTIVE,
    institution: "University of Lisbon",
    occupation: "Postdoctoral Researcher",
    country: "Portugal",
    linkedinUrl: "https://www.linkedin.com/in/clarasilva/",
  },
];

async function destroyData() {
  try {
    await sequelize.query(`
      TRUNCATE TABLE
        jobsparks.job,
        jobsparks.cv_keyword,
        jobsparks.file,
        jobsparks."user"
      RESTART IDENTITY CASCADE;
    `);

    if (path.resolve(storageAbsRoot) === path.resolve(projectRoot)) {
      throw new Error("Refusing to delete storage: resolved storage path points to project root.");
    }

    await fs.rm(storageAbsRoot, { recursive: true, force: true });

    console.log("Data Destroyed".green.inverse);
    await sequelize.close();
    process.exit(0);
  } catch (err) {
    console.error(err);
    await sequelize.close();
    process.exit(1);
  }
}

async function walkFiles(dirPath) {
  const out = [];
  const stack = [dirPath];

  while (stack.length > 0) {
    const current = stack.pop();
    const entries = await fs.readdir(current, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        stack.push(fullPath);
      } else if (entry.isFile()) {
        out.push(fullPath);
      }
    }
  }

  return out.sort((a, b) => a.localeCompare(b));
}

function getMimeType(fileName) {
  const ext = path.extname(fileName).toLowerCase();
  const mimeMap = {
    ".json": "application/json",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".pdf": "application/pdf",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  };

  return mimeMap[ext] || "application/octet-stream";
}

function getBucketAndVisibility(filePath) {
  const rel = path.relative(seederDataDir, filePath).replace(/\\/g, "/");
  const [bucket] = rel.split("/");
  if (!ALLOWED_BUCKETS.has(bucket)) {
    throw new Error(`Unsupported bucket directory in seeder data: ${rel}`);
  }

  const visibility = (bucket === "assets" || bucket === "profile_photos") ? "public" : "private";
  return { bucket, visibility };
}

async function saveFileToStorageAndDb({ sourcePath, uploadedBy }) {
  const { bucket, visibility } = getBucketAndVisibility(sourcePath);
  const baseName = path.basename(sourcePath);
  const targetAbsPath = path.join(storageAbsRoot, visibility, bucket, baseName);

  await fs.mkdir(path.dirname(targetAbsPath), { recursive: true });
  const fileBuffer = await fs.readFile(sourcePath);

  await fs.writeFile(targetAbsPath, fileBuffer);

  const relToProject = path.relative(projectRoot, targetAbsPath).replace(/\\/g, "/").replace(/^\/+/, "");
  const storageRelPath = relToProject || `${normalizedStorageBase}/${visibility}/${bucket}/${baseName}`;

  const fileRow = File.build({
    name: baseName,
    storageKey: storageRelPath.replace(/\\/g, "/"),
    size: fileBuffer.length,
    mimeType: getMimeType(baseName),
    uploadedBy,
  });
  fileRow.setFileBuffer(fileBuffer);
  await fileRow.save();

  return fileRow;
}

async function importData() {
  try {
    const admin = await initializeBaseData();

    const createdUsers = await User.bulkCreate(users, {
      individualHooks: true,
      returning: true,
    });

    const userMap = {};
    for (const u of createdUsers) {
      const prefix = u.email.split("@")[0];
      userMap[prefix] = u;
    }

    const user1 = userMap["user1"];
    const user2 = userMap["user2"];

    const sampleKeywords = [
      // user1 — full-stack SE profile
      { userId: user1.id, keyword: "javascript", category: CV_KEYWORD_CATEGORY.LANGUAGE, score: 90 },
      { userId: user1.id, keyword: "typescript", category: CV_KEYWORD_CATEGORY.LANGUAGE, score: 85 },
      { userId: user1.id, keyword: "python", category: CV_KEYWORD_CATEGORY.LANGUAGE, score: 70 },
      { userId: user1.id, keyword: "react", category: CV_KEYWORD_CATEGORY.TOOL, score: 88 },
      { userId: user1.id, keyword: "node.js", category: CV_KEYWORD_CATEGORY.TOOL, score: 82 },
      { userId: user1.id, keyword: "docker", category: CV_KEYWORD_CATEGORY.TOOL, score: 75 },
      { userId: user1.id, keyword: "postgresql", category: CV_KEYWORD_CATEGORY.TOOL, score: 72 },
      { userId: user1.id, keyword: "git", category: CV_KEYWORD_CATEGORY.TOOL, score: 95 },
      { userId: user1.id, keyword: "rest api design", category: CV_KEYWORD_CATEGORY.DOMAIN, score: 80 },
      { userId: user1.id, keyword: "agile", category: CV_KEYWORD_CATEGORY.DOMAIN, score: 65 },
      { userId: user1.id, keyword: "unit testing", category: CV_KEYWORD_CATEGORY.SKILL, score: 70 },
      { userId: user1.id, keyword: "code review", category: CV_KEYWORD_CATEGORY.SKILL, score: 68 },
      // user2 — backend/data profile
      { userId: user2.id, keyword: "python", category: CV_KEYWORD_CATEGORY.LANGUAGE, score: 92 },
      { userId: user2.id, keyword: "sql", category: CV_KEYWORD_CATEGORY.LANGUAGE, score: 88 },
      { userId: user2.id, keyword: "java", category: CV_KEYWORD_CATEGORY.LANGUAGE, score: 75 },
      { userId: user2.id, keyword: "spark", category: CV_KEYWORD_CATEGORY.TOOL, score: 80 },
      { userId: user2.id, keyword: "kafka", category: CV_KEYWORD_CATEGORY.TOOL, score: 77 },
      { userId: user2.id, keyword: "kubernetes", category: CV_KEYWORD_CATEGORY.TOOL, score: 72 },
      { userId: user2.id, keyword: "tensorflow", category: CV_KEYWORD_CATEGORY.TOOL, score: 68 },
      { userId: user2.id, keyword: "data engineering", category: CV_KEYWORD_CATEGORY.DOMAIN, score: 85 },
      { userId: user2.id, keyword: "machine learning", category: CV_KEYWORD_CATEGORY.DOMAIN, score: 78 },
      { userId: user2.id, keyword: "data pipeline", category: CV_KEYWORD_CATEGORY.SKILL, score: 74 },
    ];

    await CvKeyword.bulkCreate(sampleKeywords, { ignoreDuplicates: true });

    const sampleJobs = [
      // user1 — full-stack SE profile
      {
        savedBy: user1.id,
        linkedinJobId: "3800000001",
        title: "Full Stack JavaScript Developer",
        company: "ASML",
        location: "Eindhoven, North Holland, Netherlands",
        url: "https://www.linkedin.com/jobs/view/full-stack-javascript-developer-at-asml-3800000001",
        description: "We are looking for a Full Stack JavaScript Developer with experience in React, Node.js, TypeScript, and PostgreSQL. Docker and Kubernetes knowledge is a plus.",
        registeredSponsor: 1,
        status: JOB_STATUS.SAVED,
        notes: "Strong match — React, Node.js, TypeScript daily",
        postedAt: new Date("2026-05-10"),
      },
      {
        savedBy: user1.id,
        linkedinJobId: "3800000002",
        title: "Software Engineer - Backend",
        company: "Booking.com",
        location: "Amsterdam, North Holland, Netherlands",
        url: "https://www.linkedin.com/jobs/view/software-engineer-backend-at-booking-com-3800000002",
        description: "Backend engineer role working with Python, PostgreSQL, Kafka, and Docker in a high-scale environment.",
        registeredSponsor: 1,
        status: JOB_STATUS.APPLIED,
        notes: "Applied — awaiting response",
        postedAt: new Date("2026-05-08"),
      },
      {
        savedBy: user1.id,
        linkedinJobId: "3800000003",
        title: "Frontend Developer (React)",
        company: "Some Startup B.V.",
        location: "Utrecht, Netherlands",
        url: "https://www.linkedin.com/jobs/view/frontend-developer-react-at-some-startup-3800000003",
        description: "React developer role for a SaaS startup. TypeScript, Git, and REST API experience required.",
        registeredSponsor: 0,
        status: JOB_STATUS.SAVED,
        notes: null,
        postedAt: new Date("2026-05-12"),
      },
      // user2 — backend/data profile
      {
        savedBy: user2.id,
        linkedinJobId: "3800000004",
        title: "Data Engineer",
        company: "Philips",
        location: "Eindhoven, Netherlands",
        url: "https://www.linkedin.com/jobs/view/data-engineer-at-philips-3800000004",
        description: "Data Engineer role with Spark, Kafka, Python, and Kubernetes on Azure cloud. Machine learning pipeline experience preferred.",
        registeredSponsor: 1,
        status: JOB_STATUS.INTERVIEW,
        notes: "Interview scheduled for 2026-05-20",
        postedAt: new Date("2026-05-05"),
      },
      {
        savedBy: user2.id,
        linkedinJobId: "3800000005",
        title: "Machine Learning Engineer",
        company: "Shell",
        location: "The Hague, South Holland, Netherlands",
        url: "https://www.linkedin.com/jobs/view/machine-learning-engineer-at-shell-3800000005",
        description: "ML engineer position. TensorFlow, Python, data engineering, and Kubernetes experience required.",
        registeredSponsor: 1,
        status: JOB_STATUS.SAVED,
        notes: null,
        postedAt: new Date("2026-05-11"),
      },
    ];

    await Job.bulkCreate(sampleJobs, { ignoreDuplicates: true });

    const allSeederFiles = await walkFiles(seederDataDir);

    for (const filePath of allSeederFiles) {
      const uploadedBy = filePath.includes(`${path.sep}profile_photos${path.sep}`) ? user1.id : admin.id;
      await saveFileToStorageAndDb({ sourcePath: filePath, uploadedBy });
    }

    console.log("Data Imported".green.inverse);
    await sequelize.close();
    process.exit(0);
  } catch (err) {
    console.error("Failed to import data".red, err);
    await sequelize.close();
    process.exit(1);
  }
}

const isDirectExecution =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectExecution) {
  await connectDb();
  if (process.argv[2] === "-d") {
    await destroyData();
  } else {
    await importData();
  }
}
