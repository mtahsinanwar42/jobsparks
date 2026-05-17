import { useQuery } from "@tanstack/react-query";
import { referenceDataService } from "@/services/referenceDataService";

export function useSponsors() {
  return useQuery({
    queryKey: ["job-sponsors"],
    queryFn: () => referenceDataService.getJobSponsors(),
    staleTime: 1000 * 60 * 60,
  });
}
