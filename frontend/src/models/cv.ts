export enum CvKeywordCategory {
  LANGUAGE = "language",
  TOOL = "tool",
  DOMAIN = "domain",
  SKILL = "skill",
}

export interface CvKeyword {
  id: number;
  userId: number;
  keyword: string;
  category: CvKeywordCategory;
  score: number;
  createdAt: string;
  updatedAt: string;
}

export interface CvKeywordsResponse {
  success: boolean;
  total: number;
  data: CvKeyword[];
}

export interface PutKeywordsPayload {
  keyword: string;
  category: CvKeywordCategory;
  score: number;
}
