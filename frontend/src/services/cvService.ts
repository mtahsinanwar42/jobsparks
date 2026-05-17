import type { CvKeyword, CvKeywordsResponse, PutKeywordsPayload } from "@/models/cv";
import { api } from "./api";

export const cvService = {
  getKeywords: async (): Promise<CvKeywordsResponse> => {
    return api.get<CvKeywordsResponse>(
      "/cv/keywords?paginate=false&sort=-score",
      true,
    );
  },

  putKeywords: async (
    keywords: PutKeywordsPayload[],
  ): Promise<{ success: boolean; data: CvKeyword[] }> => {
    return api.put<{ success: boolean; data: CvKeyword[] }>(
      "/cv/keywords",
      keywords,
      true,
    );
  },

  deleteKeywords: async (): Promise<{
    success: boolean;
    data: { deleted: number };
  }> => {
    return api.delete<{ success: boolean; data: { deleted: number } }>(
      "/cv/keywords",
      true,
    );
  },

  extractKeywords: async (): Promise<{
    success: boolean;
    data: { extracted: number };
  }> => {
    return api.post<{ success: boolean; data: { extracted: number } }>(
      "/cv/keywords-extraction",
      undefined,
      true,
    );
  },
};
