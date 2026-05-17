import { api } from "./api";

export interface JobSponsorsResponse {
  success: boolean;
  count: number;
  data: string[];
}

export const referenceDataService = {
  getJobSponsors: async (): Promise<JobSponsorsResponse> => {
    return api.get<JobSponsorsResponse>("/reference-data/job-sponsors");
  },
};
