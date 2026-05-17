import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { jobService, type SaveJobPayload } from "@/services/jobService";

export function useSavedJobs() {
  return useQuery({
    queryKey: ["jobs-saved"],
    queryFn: () => jobService.getSavedJobs(),
  });
}

export function useSaveJobMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SaveJobPayload) => jobService.saveJob(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs-saved"] });
    },
  });
}

export function useDeleteSavedJobMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (jobId: number) => jobService.deleteSavedJob(jobId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs-saved"] });
    },
  });
}

export function useDeleteAllSavedJobsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => jobService.deleteAllJobs(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs-saved"] });
    },
  });
}
