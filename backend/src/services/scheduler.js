import cron from "node-cron";
import { UPDATE_SCHEDULER_TIME_PATTERN } from "../utils/constants.js";

export function createSchedulerService({ refDataService }) {

  async function refreshCountriesJob() {
    console.log("[Scheduler] refreshCountries started");

    try {
      const before = await refDataService.getCountries();
      const after = await refDataService.refreshCountries();

      const beforeSet = new Set(before);
      const afterSet = new Set(after);

      const added = after.filter(c => !beforeSet.has(c));
      const removed = before.filter(c => !afterSet.has(c));

      console.log(
        `[Scheduler] refreshCountries finished (${after.length} countries)`
      );

      if (added.length) {
        console.log(`[Scheduler] countries added (${added.length})`);
      }

      if (removed.length) {
        console.log(`[Scheduler] countries removed (${removed.length})`);
      }
    } catch (err) {
      console.error("[Scheduler] refreshCountries failed:", err);
    }
  }

  async function refreshJobSponsorsJob() {
    console.log("[Scheduler] refreshJobSponsors started");

    try {
      const before = await refDataService.getJobSponsors();
      const after = await refDataService.refreshJobSponsors();

      const beforeOrgs = new Set(before.map((s) => s.organisation));
      const afterOrgs = new Set(after.map((s) => s.organisation));

      const added = after.filter((s) => !beforeOrgs.has(s.organisation));
      const removed = before.filter((s) => !afterOrgs.has(s.organisation));

      console.log(
        `[Scheduler] refreshJobSponsors finished (${after.length} sponsors)`
      );

      if (added.length) {
        console.log(`[Scheduler] job sponsors added (${added.length})`);
      }

      if (removed.length) {
        console.log(`[Scheduler] job sponsors removed (${removed.length})`);
      }
    } catch (err) {
      console.error("[Scheduler] refreshJobSponsors failed:", err);
    }
  }

  function start() {
    cron.schedule(UPDATE_SCHEDULER_TIME_PATTERN.COUNTRIES, refreshCountriesJob, {
      scheduled: true,
    });

    cron.schedule(UPDATE_SCHEDULER_TIME_PATTERN.JOB_SPONSORS, refreshJobSponsorsJob, {
      scheduled: true,
    });

    console.log(`[Scheduler] jobs have started`);
  }

  return {
    start,
  };
}
