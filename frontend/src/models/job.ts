export enum JobStatus {
  SAVED = 1,
  APPLIED = 2,
  INTERVIEW = 3,
  OFFER = 4,
  REJECTED = 5,
}

export interface Job {
  id: number;
  linkedinJobId: string;
  title: string;
  company: string;
  location: string;
  url: string;
  description: string;
  status: JobStatus;
  registeredSponsor: number; // 0=no, 1=yes
  notes?: string;
  savedBy: number;
  postedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface JobSearchResult {
  linkedinJobId: string;
  title: string;
  company: string;
  location: string;
  url: string;
  postedAt: string;
  matchScore: number;
  isRegisteredSponsor: boolean;
  isSaved: boolean;
}

export interface JobsListResponse {
  success: boolean;
  total: number;
  pagination?: {
    next?: { page?: number; limit?: number };
    prev?: { page?: number; limit?: number } | null;
  };
  data: Job[];
}

export interface JobSearchResponse {
  success: boolean;
  data: JobSearchResult[];
}
