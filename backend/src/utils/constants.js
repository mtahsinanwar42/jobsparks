export const MONTH_ABBR = Object.freeze(["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]);

export function getFormattedEnumLabel(enumObj, value, fallback = "Unknown") {
  const rawLabel = Object.keys(enumObj).find(
    (key) => enumObj[key] === value
  );

  if (!rawLabel) {
    return fallback;
  }

  return rawLabel
    .toLowerCase()
    .split(/[_-]+/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export const USER_STATUS = Object.freeze({
  INACTIVE: 0,
  ACTIVE: 1,
  SUSPENDED: 2,
  DELETED: 9,
});
export const USER_ROLE = Object.freeze({
  USER: "USER",
  ADMIN: "ADMIN",
});

export const FILE_BUCKETS = {
  cvs: { visibility: "private", maxSize: 10_000_000, types: /docx|pdf/ },
  profile_photos: { visibility: "public", maxSize: 5_000_000, types: /jpg|jpeg|png/ },
  assets: { visibility: "public", maxSize: 5_000_000, types: /jpg|jpeg|png|svg|json/ },
};

export const REFERENCE_FILES = Object.freeze({
  COUNTRIES: "countries.txt",
  JOB_SPONSORS: "job-sponsors-recognized.txt",
});

export const COUNTRIES_CONFIG = Object.freeze({
  URL:
    process.env.COUNTRIES_URL
    || "https://gist.githubusercontent.com/kalinchernev/486393efcca01623b18d/raw/countries",
});

export const JOB_SPONSORS_CONFIG = Object.freeze({
  URL:
    process.env.JOB_SPONSORS_STATIC_PAGE_URL
    || "https://ind.nl/en/public-register-recognised-sponsors/public-register-work",
});

export const DEFAULT_PAGE_NO = 1;
export const DEFAULT_PAGE_LIMIT = 10;

export const UPDATE_SCHEDULER_TIME_PATTERN = Object.freeze({
  COUNTRIES: "0 30 2 * * 0",
  JOB_SPONSORS: "0 0 3 * * 0",
});

export const JOB_STATUS = Object.freeze({
  SAVED: 1,
  APPLIED: 2,
  INTERVIEW: 3,
  OFFER: 4,
  REJECTED: 5,
});

export const CV_KEYWORD_CATEGORY = Object.freeze({
  LANGUAGE: "language",
  TOOL: "tool",
  DOMAIN: "domain",
  SKILL: "skill",
});

export const CV_KEYWORD_DEFAULT_TOP_N = 20;

export const CV_KEYWORD_LISTS = Object.freeze({
  LANGUAGES: [
    // general purpose
    "javascript", "typescript", "python", "java", "c++", "c#", "c", "go",
    "rust", "ruby", "php", "swift", "kotlin", "scala", "dart", "elixir",
    "haskell", "perl", "groovy",
    // systems / legacy
    "assembly", "cobol", "fortran", "pascal", "objective-c",
    // scripting / data / query
    "matlab", "bash", "shell", "powershell", "fish",
    "sql", "plsql", "tsql", "graphql", "sparql",
    // web
    "html", "css", "sass", "scss", "less",
    // other
    "solidity", "move", "cairo", "prolog", "lisp", "scheme", "apex", "abap",
  ],
  TOOLS: [
    // version control
    "git", "github", "gitlab", "bitbucket",
    // ci/cd
    "jenkins", "github actions", "gitlab ci", "circleci", "travisci",
    "teamcity", "bamboo", "argocd", "flux",
    // containers & orchestration
    "docker", "kubernetes", "k8s", "helm", "podman", "containerd", "openshift", "rancher",
    // infrastructure
    "terraform", "ansible", "pulumi", "cdk", "sam", "vagrant", "packer",
    "consul", "vault", "istio", "envoy", "linkerd",
    // cloud platforms
    "aws", "gcp", "azure", "cloudflare", "vercel", "netlify", "heroku",
    "digitalocean", "fly.io",
    // cloud services
    "ec2", "s3", "lambda", "ecs", "eks", "gke", "cloudfront",
    "rds", "sqs", "sns", "eventbridge", "bigquery", "pubsub",
    // observability
    "prometheus", "grafana", "datadog", "newrelic", "sentry", "splunk",
    "logstash", "kibana", "elasticsearch", "opentelemetry", "jaeger",
    "zipkin", "loki", "victoria metrics",
    // web servers / proxy
    "nginx", "apache", "caddy", "haproxy", "traefik",
    // project / collaboration
    "jira", "confluence", "notion", "linear", "trello", "asana", "slack",
    "figma", "zeplin", "miro", "azure boards",
    // editors / ide
    "vscode", "intellij", "eclipse", "vim", "neovim", "emacs", "xcode",
    "android studio",
    // build tools
    "webpack", "vite", "rollup", "esbuild", "babel", "parcel",
    "maven", "gradle", "make", "cmake", "bazel", "nx",
    // package managers
    "npm", "yarn", "pnpm", "pip", "poetry", "cargo", "composer",
    "bundler", "brew",
    // testing
    "jest", "vitest", "mocha", "jasmine", "karma", "ava",
    "cypress", "playwright", "puppeteer", "selenium",
    "pytest", "junit", "testng", "mockito", "rspec",
    "sonarqube", "codecov",
    // frontend frameworks
    "react", "vue", "angular", "svelte", "solid", "qwik",
    "nextjs", "next.js", "nuxt", "remix", "astro", "gatsby",
    "hugo", "11ty",
    "redux", "zustand", "mobx", "pinia", "recoil",
    "tailwind", "bootstrap", "material ui", "storybook", "framer motion",
    // backend frameworks
    "express", "fastify", "nestjs", "koa", "hapi", "strapi",
    "fastapi", "django", "flask", "tornado", "starlette",
    "spring", "spring boot", "quarkus", "micronaut",
    "rails", "sinatra", "laravel", "symfony", "codeigniter",
    "gin", "fiber", "echo", "chi", "gorilla",
    "actix", "axum", "rocket", "warp",
    "beego", "iris",
    "asp.net", "blazor",
    // runtimes
    "nodejs", "node.js", "deno", "bun",
    // mobile
    "react native", "flutter", "electron", "ionic", "capacitor",
    // databases — relational
    "postgresql", "postgres", "mysql", "mariadb", "sqlite",
    "mssql", "oracle", "cockroachdb", "azure sql server",
    // databases — nosql / document
    "mongodb", "couchdb", "dynamodb", "firestore",
    // databases — cache / kv
    "redis", "memcached", "dragonfly",
    // databases — search
    "elasticsearch", "opensearch", "typesense", "meilisearch",
    // databases — graph
    "neo4j", "arangodb", "dgraph",
    // databases — timeseries / analytics
    "cassandra", "influxdb", "clickhouse", "snowflake", "redshift",
    "bigquery", "duckdb",
    // databases — BaaS / hosted
    "firebase", "supabase", "planetscale", "neon", "turso", "xata",
    // ORMs / query builders
    "sequelize", "prisma", "typeorm", "drizzle", "knex", "mongoose",
    "sqlalchemy", "gorm", "ecto", "hibernate", "jpa",
    // messaging / streaming
    "kafka", "rabbitmq", "nats", "activemq", "pulsar",
    "celery", "bull", "bullmq", "sidekiq",
    // data / ml
    "pytorch", "tensorflow", "keras", "jax",
    "scikit-learn", "sklearn", "xgboost", "lightgbm", "catboost",
    "pandas", "numpy", "scipy", "polars", "dask",
    "matplotlib", "seaborn", "plotly", "bokeh",
    "streamlit", "gradio", "dash",
    "spark", "hadoop", "flink", "beam",
    "dbt", "airflow", "prefect", "dagster", "luigi",
    "mlflow", "wandb", "dvc", "ray", "kubeflow",
    "langchain", "llamaindex", "huggingface", "transformers",
    "openai", "anthropic", "ollama", "onnx",
    // protocols / standards
    "grpc", "graphql", "websocket", "rest", "openapi", "protobuf",
    "oauth", "jwt", "saml", "ldap", "mqtt",
    // os / platforms
    "linux", "unix", "ubuntu", "debian", "centos", "alpine",
    "windows", "macos",
    // other
    "postman", "insomnia", "swagger",
  ],
  DOMAINS: [
    // ai / ml
    "machine learning", "deep learning", "artificial intelligence",
    "computer vision", "natural language processing", "nlp",
    "generative ai", "llm", "large language models", "mlops",
    "reinforcement learning", "transfer learning", "federated learning",
    "recommendation systems", "speech recognition", "image processing",
    // data
    "data science", "data engineering", "data analysis", "data visualization",
    "big data", "business intelligence", "etl", "data warehousing",
    "data governance", "data modeling",
    // cloud / infra
    "cloud computing", "cloud native", "serverless", "infrastructure as code",
    "site reliability", "sre", "platform engineering", "devops", "devsecops",
    "gitops", "finops",
    // security
    "cybersecurity", "network security", "application security", "appsec",
    "penetration testing", "pen testing", "zero trust", "soc",
    "identity and access management", "iam", "encryption", "pki",
    // architecture
    "software architecture", "system design", "api design",
    "microservices", "distributed systems", "event-driven architecture",
    "domain-driven design", "ddd", "clean architecture", "hexagonal architecture",
    "service mesh", "api gateway", "cqrs", "event sourcing",
    // methodology
    "agile", "scrum", "kanban", "extreme programming", "xp",
    "test-driven development", "tdd", "behavior-driven development", "bdd",
    "ci/cd", "continuous integration", "continuous deployment",
    "pair programming", "code review", "technical leadership",
    "open source",
    // paradigms
    "functional programming", "object-oriented programming", "oop",
    "reactive programming", "concurrent programming",
    // development areas
    "web development", "mobile development", "full stack",
    "frontend", "backend", "embedded systems", "iot", "edge computing",
    "game development", "ar/vr", "robotics", "real-time systems",
    "blockchain", "decentralized finance", "defi", "web3",
    // non-tech domains
    "fintech", "healthtech", "edtech", "adtech", "proptech",
    // quality / practice
    "performance optimization", "scalability", "high availability",
    "accessibility", "a11y", "internationalization", "i18n",
    "documentation", "technical writing",
  ],
});

export const JOB_DEFAULT_LOCATION = "Netherlands";
export const JOB_DEFAULT_POSTED_AT_RANGE = 7;
