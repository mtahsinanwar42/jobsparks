import { api } from "./api";
import type { Job, JobsListResponse, JobSearchResponse } from "@/models/job";

export interface SearchJobsParams {
  location: string;
  postedAtRange: number;
  title?: string;
  company?: string;
  registeredSponsor?: "yes";
  remote?: "remote" | "hybrid" | "on-site";
  sortBy?: "relevant" | "recent";
  page?: number;
}

export interface SaveJobPayload {
  linkedinJobId: string;
  title: string;
  company: string;
  location: string;
  url: string;
  postedAt?: string;
  notes?: string;
}

export const jobService = {
  searchJobs: async (params: SearchJobsParams): Promise<JobSearchResponse> => {
    const queryParams = new URLSearchParams();
    queryParams.append("location", params.location);
    queryParams.append("postedAtRange", String(params.postedAtRange));
    if (params.title) queryParams.append("title", params.title);
    if (params.company) queryParams.append("company", params.company);
    if (params.registeredSponsor) queryParams.append("registeredSponsor", params.registeredSponsor);
    if (params.remote) queryParams.append("remote", params.remote);
    if (params.sortBy) queryParams.append("sortBy", params.sortBy);
    if (params.page) queryParams.append("page", String(params.page));
    return api.get<JobSearchResponse>(`/jobs/search?${queryParams.toString()}`, true);
  },

  getSavedJobs: async (): Promise<JobsListResponse> => {
    return api.get<JobsListResponse>("/jobs?paginate=false&sort=-createdAt", true);
  },

  saveJob: async (payload: SaveJobPayload): Promise<{ success: boolean; data: Job }> => {
    return api.post<{ success: boolean; data: Job }>("/jobs", payload, true);
  },

  deleteSavedJob: async (jobId: number): Promise<{ success: boolean }> => {
    return api.delete<{ success: boolean }>(`/jobs/${jobId}`, true);
  },

  deleteAllJobs: async (): Promise<{ success: boolean }> => {
    return api.delete<{ success: boolean }>("/jobs", true);
  },
};
