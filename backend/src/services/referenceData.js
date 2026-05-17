import { load } from "cheerio";
import { REFERENCE_FILES, COUNTRIES_CONFIG, JOB_SPONSORS_CONFIG } from "../utils/constants.js";
import { ensureDirSync, resolveInDir, readLinesIfExists, writeLines, getPublicAssetsDiskDir, } from "../utils/file.js";
import { getJson, getText } from "../helpers/http.js";
import { normalizeSponsorName } from "../utils/string.js";

const JOB_SPONSOR_SEPARATOR = "\t";

export function createRefDataService({ }) {
  async function getCountries() {
    const assetsDir = getPublicAssetsDiskDir();
    ensureDirSync(assetsDir);

    const countriesPath = resolveInDir(assetsDir, REFERENCE_FILES.COUNTRIES);
    const existing = readLinesIfExists(countriesPath);

    if (existing.length) {
      return existing;
    }

    const extracted = await extractCountriesFromApi();
    return writeLines(countriesPath, extracted);
  }

  async function refreshCountries() {
    const assetsDir = getPublicAssetsDiskDir();
    ensureDirSync(assetsDir);

    const countriesPath = resolveInDir(assetsDir, REFERENCE_FILES.COUNTRIES);
    const extracted = await extractCountriesFromApi();
    return writeLines(countriesPath, extracted);
  }

  async function extractCountriesFromApi() {
    const text = await getText(COUNTRIES_CONFIG.URL);

    return text
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  async function getJobSponsors() {
    const assetsDir = getPublicAssetsDiskDir();
    ensureDirSync(assetsDir);

    const sponsorsPath = resolveInDir(assetsDir, REFERENCE_FILES.JOB_SPONSORS);
    const existing = readLinesIfExists(sponsorsPath);

    if (existing.length) {
      return existing;
    }

    const extracted = await extractJobSponsorsFromPage();
    writeLines(sponsorsPath, extracted);
    return extracted;
  }

  async function refreshJobSponsors() {
    const assetsDir = getPublicAssetsDiskDir();
    ensureDirSync(assetsDir);

    const sponsorsPath = resolveInDir(assetsDir, REFERENCE_FILES.JOB_SPONSORS);
    const extracted = await extractJobSponsorsFromPage();
    writeLines(sponsorsPath, extracted);
    return extracted;
  }

  async function extractJobSponsorsFromPage() {
    const [html, countries] = await Promise.all([
      getText(JOB_SPONSORS_CONFIG.URL, {
        headers: { Accept: "text/html,application/xhtml+xml,*/*;q=0.8" },
        timeoutMs: 60_000,
      }),
      getCountries(),
    ]);

    const $ = load(html);
    const sponsors = [];

    $(".responsive-table-inner table tbody tr").each((_, row) => {
      const orgCell = $(row).find("th");
      const raw = $(orgCell[0]).text().trim();
      if (!raw) return;
      if (/['"]/.test(raw)) return;
      const organisation = normalizeSponsorName(raw, countries);
      if (organisation) {
        sponsors.push(organisation);
      }
    });

    return sponsors;
  }

  return {
    getCountries,
    refreshCountries,
    getJobSponsors,
    refreshJobSponsors,
  }
}
