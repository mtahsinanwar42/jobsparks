import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cvService } from "@/services/cvService";
import type { PutKeywordsPayload } from "@/models/cv";

export function useKeywords(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["cv-keywords"],
    queryFn: () => cvService.getKeywords(),
    enabled: options?.enabled ?? true,
  });
}

export function usePutKeywordsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (keywords: PutKeywordsPayload[]) =>
      cvService.putKeywords(keywords),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cv-keywords"] });
    },
  });
}

export function useDeleteKeywordsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => cvService.deleteKeywords(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cv-keywords"] });
    },
  });
}

export function useExtractKeywordsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => cvService.extractKeywords(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cv-keywords"] });
    },
  });
}
