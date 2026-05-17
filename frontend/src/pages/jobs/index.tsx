import { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useLocation } from "react-router-dom";
import { Star, Briefcase, Info, Building2, MapPin, Calendar, ShieldCheck, Wifi, ArrowUpDown } from "lucide-react";
import { Breadcrumb } from "@/components/common/Breadcrumb";
import PageTitle from "@/components/common/PageTitle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { jobService, type SearchJobsParams } from "@/services/jobService";
import { useSavedJobs, useSaveJobMutation, useDeleteSavedJobMutation, useDeleteAllSavedJobsMutation } from "@/hooks/useJobs";
import { type Job, type JobSearchResult } from "@/models/job";

type Tab = "saved" | "search";

const SELECT_NONE = "__none__";


function formatPostedAt(dateStr: string) {
  if (!dateStr) return "";
  try {
    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center py-16">
      <svg
        className="animate-spin h-8 w-8 text-indigo-500"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
    </div>
  );
}

interface SavedJobCardProps {
  job: Job;
  rowNumber: number;
  onUnsave: (id: number, title: string) => void;
}

function SavedJobCard({ job, rowNumber, onUnsave }: SavedJobCardProps) {
  return (
    <div className="rounded-lg border border-yellow-400/70 bg-card shadow-sm p-4 flex justify-between items-start gap-4 transition-shadow hover:shadow-md">
      <div className="flex-1 min-w-0">
        <p
          onClick={() => window.open(job.url, "_blank", "noopener,noreferrer")}
          className="font-semibold text-foreground break-words cursor-pointer hover:underline underline-offset-2 w-fit"
        >
          <span className="text-xs text-muted-foreground font-normal mr-1.5">#{rowNumber}</span>
          {job.title}
        </p>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span className="flex items-center gap-1" title="Company">
            <Building2 className="w-3.5 h-3.5 shrink-0" />
            {job.company}
          </span>
          <span className="flex items-center gap-1" title="Location">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            {job.location}
          </span>
          <span className="flex items-center gap-1" title="Registered Sponsor">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            {job.registeredSponsor === 1 ? "Yes" : "Not Known"}
          </span>
          {job.postedAt && (
            <span className="flex items-center gap-1" title="Posted Date">
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              {formatPostedAt(job.postedAt)}
            </span>
          )}
        </div>
      </div>
      <span
        onClick={() => onUnsave(job.id, job.title)}
        title="Remove from saved"
        className="shrink-0 p-1 text-yellow-500 hover:text-yellow-600 cursor-pointer transition-colors"
      >
        <Star className="w-5 h-5 fill-current" />
      </span>
    </div>
  );
}

interface SearchJobCardProps {
  job: JobSearchResult;
  rowNumber: number;
  savedId: number | undefined;
  onSave: (job: JobSearchResult) => void;
  onUnsave: (id: number, title: string) => void;
  isSaving: boolean;
}

function SearchJobCard({ job, rowNumber, savedId, onSave, onUnsave, isSaving }: SearchJobCardProps) {
  const isSaved = savedId !== undefined;

  return (
    <div className="rounded-lg border border-yellow-400/70 bg-card shadow-sm p-4 flex justify-between items-start gap-4 transition-shadow hover:shadow-md">
      <div className="flex-1 min-w-0">
        <p
          onClick={() => window.open(job.url, "_blank", "noopener,noreferrer")}
          className="font-semibold text-foreground break-words cursor-pointer hover:underline underline-offset-2 w-fit"
        >
          <span className="text-xs text-muted-foreground font-normal mr-1.5">#{rowNumber}</span>
          {job.title}
        </p>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span className="flex items-center gap-1" title="Company">
            <Building2 className="w-3.5 h-3.5 shrink-0" />
            {job.company}
          </span>
          <span className="flex items-center gap-1" title="Location">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            {job.location}
          </span>
          <span className="flex items-center gap-1" title="Registered Sponsor">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            {job.isRegisteredSponsor ? "Yes" : "Not Known"}
          </span>
          {job.postedAt && (
            <span className="flex items-center gap-1" title="Posted Date">
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              {formatPostedAt(job.postedAt)}
            </span>
          )}
        </div>
      </div>
      <span
        onClick={() => !isSaving && (isSaved ? onUnsave(savedId!, job.title) : onSave(job))}
        title={isSaved ? "Remove from saved" : "Save job"}
        className={`shrink-0 p-1 text-yellow-500 hover:text-yellow-600 transition-colors ${isSaving ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}`}
      >
        <Star className={`w-5 h-5 ${isSaved ? "fill-current" : ""}`} />
      </span>
    </div>
  );
}

const POSTED_AT_OPTIONS = [
  { value: "1", label: "Last 24 Hours" },
  { value: "7", label: "Last 7 Days" },
  { value: "30", label: "Last 30 Days" },
];

type SponsorFilter = "yes" | "";
type RemoteFilter = "remote" | "hybrid" | "on-site" | "";

interface SearchFormData {
  location: string;
  postedAtRange: "1" | "7" | "30";
  title: string;
  company: string;
  sortBy: "relevant" | "recent";
}

type SearchParamsBase = Omit<SearchJobsParams, "page">;

const DEFAULT_FORM_DATA: SearchFormData = {
  location: "Netherlands",
  postedAtRange: "7",
  title: "",
  company: "",
  sortBy: "relevant",
};

export default function Jobs() {
  const navigate = useNavigate();
  const location = useLocation();
  const activeTab: Tab = location.pathname.endsWith("/search") ? "search" : "saved";
  const setActiveTab = (tab: Tab) => navigate(`/jobs/${tab}`);

  // Saved jobs
  const { data: savedJobsResponse, isLoading: isSavedLoading, error: savedError } = useSavedJobs();
  const saveJobMutation = useSaveJobMutation();
  const deleteJobMutation = useDeleteSavedJobMutation();
  const deleteAllJobsMutation = useDeleteAllSavedJobsMutation();

  // Delete single confirmation
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; title: string } | null>(null);
  // Delete all confirmation
  const [deleteAllConfirm, setDeleteAllConfirm] = useState(false);

  const savedJobsMap = useMemo(() => {
    const map = new Map<string, number>(); // linkedinJobId → DB id
    savedJobsResponse?.data?.forEach((job) => {
      map.set(job.linkedinJobId, job.id);
    });
    return map;
  }, [savedJobsResponse]);

  // Search form state
  const [formData, setFormData] = useState<SearchFormData>(DEFAULT_FORM_DATA);
  const [sponsorFilter, setSponsorFilter] = useState<SponsorFilter>("");
  const [remoteFilter, setRemoteFilter] = useState<RemoteFilter>("");

  // Search results state
  const [searchParams, setSearchParams] = useState<SearchParamsBase | null>(null);
  const [searchPage, setSearchPage] = useState(1);
  const [allSearchResults, setAllSearchResults] = useState<JobSearchResult[]>([]);
  const [hasMore, setHasMore] = useState(false);

  const searchQueryParams = searchParams ? { ...searchParams, page: searchPage } : null;

  const {
    data: searchData,
    isLoading: isSearchLoading,
    isFetching: isSearchFetching,
    error: searchError,
  } = useQuery({
    queryKey: ["jobs-search", searchParams, searchPage],
    queryFn: () => jobService.searchJobs(searchQueryParams!),
    enabled: searchQueryParams !== null,
    staleTime: 60_000,
  });

  useEffect(() => {
    if (!searchData?.data) return;
    if (searchPage === 1) {
      setAllSearchResults(searchData.data);
    } else {
      setAllSearchResults((prev) => [...prev, ...searchData.data]);
    }
    setHasMore(searchData.data.length > 0);
  }, [searchData]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.location.trim()) return;

    const params: SearchParamsBase = {
      location: formData.location.trim(),
      postedAtRange: Number(formData.postedAtRange),
      sortBy: formData.sortBy,
    };
    if (formData.title.trim()) params.title = formData.title.trim();
    if (formData.company.trim()) params.company = formData.company.trim();
    if (sponsorFilter === "yes") params.registeredSponsor = "yes";
    if (remoteFilter) params.remote = remoteFilter;

    setAllSearchResults([]);
    setHasMore(false);
    setSearchPage(1);
    setSearchParams(params);
  };

  const handleReset = () => {
    setFormData(DEFAULT_FORM_DATA);
    setSponsorFilter("");
    setRemoteFilter("");
    setSearchParams(null);
    setSearchPage(1);
    setAllSearchResults([]);
    setHasMore(false);
  };

  const handleSeeMore = () => {
    setSearchPage((prev) => prev + 1);
  };

  const handleSaveJob = (job: JobSearchResult) => {
    saveJobMutation.mutate({
      linkedinJobId: job.linkedinJobId,
      title: job.title,
      company: job.company,
      location: job.location,
      url: job.url,
      postedAt: job.postedAt,
    });
  };

  const handleUnsaveRequest = (id: number, title: string) => {
    setDeleteTarget({ id, title });
  };

  const handleUnsaveConfirm = () => {
    if (!deleteTarget) return;
    deleteJobMutation.mutate(deleteTarget.id, {
      onSuccess: () => setDeleteTarget(null),
    });
  };

  const savedJobs = savedJobsResponse?.data ?? [];

  return (
    <div>
      <Breadcrumb items={[{ label: "Jobs" }]} />

      <div className="mb-6">
        <PageTitle title="Jobs" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-6">
        {/* Sidebar nav */}
        <div className="h-fit gradient-card rounded-lg overflow-hidden">
          <nav>
            {(["saved", "search"] as Tab[]).map((tab, i, arr) => (
              <div
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "block px-4 py-3 text-sm capitalize transition-colors cursor-pointer hover:bg-accent/70",
                  i < arr.length - 1 ? "border-b border-white/20" : "",
                  activeTab === tab
                    ? "bg-accent/70 text-foreground font-medium"
                    : "bg-slate-900 text-muted-foreground",
                )}
              >
                {tab}
              </div>
            ))}
          </nav>
        </div>

        {/* Tab content */}
        <div>
          {/* Saved Tab */}
          {activeTab === "saved" && (
            <div>
              {isSavedLoading ? (
                <LoadingSpinner />
              ) : savedError ? (
                <div className="text-red-600 text-sm py-4">{(savedError as Error).message}</div>
              ) : savedJobs.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
                  <Briefcase className="w-10 h-10" />
                  <p className="font-medium">No saved jobs yet</p>
                  <p className="text-sm">Switch to the Search tab to find and save jobs.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {savedJobs.map((job, index) => (
                    <SavedJobCard key={job.id} job={job} rowNumber={index + 1} onUnsave={handleUnsaveRequest} />
                  ))}
                  <div className="flex justify-center mt-4">
                    <Button
                      variant="destructive"
                      onClick={() => setDeleteAllConfirm(true)}
                    >
                      Remove All
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Search Tab */}
          {activeTab === "search" && (
            <div>
              {/* Info banner */}
              <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 mb-6 text-sm text-emerald-700">
                <Info className="w-4 h-4 mt-0.5 shrink-0" />
                <span>
                  Your top highest-scored CV keywords are automatically used to find relevant
                  jobs. Keep them up to date on the{" "}
                  <a href="/keywords" className="underline underline-offset-2 hover:opacity-80">
                    Keywords
                  </a>{" "}
                  page.
                </span>
              </div>

              {/* Search Form */}
              <div className="relative rounded-lg border border-border bg-card shadow-md p-6 mb-6">
                <form onSubmit={handleSearch} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="flex items-center gap-1.5 text-sm font-medium mb-2 text-heading">
                        <MapPin className="w-3.5 h-3.5" />
                        Location <span className="text-red-500">*</span>
                      </label>
                      <Input
                        type="text"
                        name="location"
                        value={formData.location}
                        onChange={handleInputChange}
                        placeholder="e.g. London, United Kingdom"
                      />
                    </div>

                    <div>
                      <label className="flex items-center gap-1.5 text-sm font-medium mb-2 text-heading">
                        <Calendar className="w-3.5 h-3.5" />
                        Posting Date <span className="text-red-500">*</span>
                      </label>
                      <Select
                        value={formData.postedAtRange}
                        onValueChange={(val) =>
                          setFormData((prev) => ({
                            ...prev,
                            postedAtRange: val as SearchFormData["postedAtRange"],
                          }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {POSTED_AT_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="flex items-center gap-1.5 text-sm font-medium mb-2 text-heading">
                        <Briefcase className="w-3.5 h-3.5" />
                        Title
                      </label>
                      <Input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleInputChange}
                        placeholder="e.g. Software Engineer"
                      />
                    </div>

                    <div>
                      <label className="flex items-center gap-1.5 text-sm font-medium mb-2 text-heading">
                        <Building2 className="w-3.5 h-3.5" />
                        Company
                      </label>
                      <Input
                        type="text"
                        name="company"
                        value={formData.company}
                        onChange={handleInputChange}
                        placeholder="e.g. Google"
                      />
                    </div>

                    <div>
                      <label className="flex items-center gap-1.5 text-sm font-medium mb-2 text-heading">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Registered Sponsor
                      </label>
                      <Select
                        value={sponsorFilter || SELECT_NONE}
                        onValueChange={(val) =>
                          setSponsorFilter(val === SELECT_NONE ? "" : (val as SponsorFilter))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="No Preference" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={SELECT_NONE}>No Preference</SelectItem>
                          <SelectItem value="yes">Yes</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="flex items-center gap-1.5 text-sm font-medium mb-2 text-heading">
                        <Wifi className="w-3.5 h-3.5" />
                        Work Arrangement
                      </label>
                      <Select
                        value={remoteFilter || SELECT_NONE}
                        onValueChange={(val) =>
                          setRemoteFilter(val === SELECT_NONE ? "" : (val as RemoteFilter))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="No Preference" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={SELECT_NONE}>No Preference</SelectItem>
                          <SelectItem value="on-site">On-Site</SelectItem>
                          <SelectItem value="hybrid">Hybrid</SelectItem>
                          <SelectItem value="remote">Remote</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="flex items-center gap-1.5 text-sm font-medium mb-2 text-heading">
                        <ArrowUpDown className="w-3.5 h-3.5" />
                        Sort By <span className="text-red-500">*</span>
                      </label>
                      <div className="flex gap-6 mt-1">
                        {(["relevant", "recent"] as const).map((val) => (
                          <label key={val} className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="radio"
                              name="sortBy"
                              checked={formData.sortBy === val}
                              onChange={() => setFormData((prev) => ({ ...prev, sortBy: val }))}
                              className="accent-indigo-600"
                            />
                            <span className="text-sm text-body capitalize">{val}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3">
                    <Button type="button" variant="outline" onClick={handleReset}>
                      Reset
                    </Button>
                    <Button type="submit" disabled={!formData.location.trim()}>
                      Search
                    </Button>
                  </div>
                </form>
              </div>

              {/* Search Results */}
              {searchParams !== null && (
                <div>
                  {isSearchLoading ? (
                    <LoadingSpinner />
                  ) : searchError ? (
                    <div className="text-red-600 text-sm py-4">
                      {(searchError as Error).message}
                    </div>
                  ) : allSearchResults.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
                      <Briefcase className="w-10 h-10" />
                      <p className="font-medium">No jobs found</p>
                      <p className="text-sm">
                        Try adjusting your filters or adding more keywords.
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {allSearchResults.map((job, index) => (
                        <SearchJobCard
                          key={job.linkedinJobId}
                          job={job}
                          rowNumber={index + 1}
                          savedId={savedJobsMap.get(job.linkedinJobId)}
                          onSave={handleSaveJob}
                          onUnsave={handleUnsaveRequest}
                          isSaving={saveJobMutation.isPending}
                        />
                      ))}

                      {hasMore && (
                        <div className="flex justify-center mt-4">
                          <Button
                            variant="outline"
                            onClick={handleSeeMore}
                            disabled={isSearchFetching}
                          >
                            {isSearchFetching ? "Loading..." : "See More"}
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Remove All Confirmation Dialog */}
      <Dialog
        open={deleteAllConfirm}
        onOpenChange={(open) => {
          if (!open && !deleteAllJobsMutation.isPending) setDeleteAllConfirm(false);
        }}
        size="sm"
      >
        <DialogContent
          onClose={() => {
            if (!deleteAllJobsMutation.isPending) setDeleteAllConfirm(false);
          }}
        >
          <DialogHeader>
            <DialogTitle>Remove All Saved Jobs</DialogTitle>
          </DialogHeader>
          <DialogBody>
            <p className="text-sm">
              This will permanently remove all your saved jobs. This action cannot be undone.
            </p>
          </DialogBody>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteAllConfirm(false)}
              disabled={deleteAllJobsMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                deleteAllJobsMutation.mutate(undefined, {
                  onSuccess: () => setDeleteAllConfirm(false),
                });
              }}
              disabled={deleteAllJobsMutation.isPending}
              className="bg-red-600 hover:bg-red-700 text-white border-red-600"
            >
              {deleteAllJobsMutation.isPending ? "Removing..." : "Remove All"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Unsave Confirmation Dialog */}
      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !deleteJobMutation.isPending) setDeleteTarget(null);
        }}
        size="sm"
      >
        <DialogContent
          onClose={() => {
            if (!deleteJobMutation.isPending) setDeleteTarget(null);
          }}
        >
          <DialogHeader>
            <DialogTitle>Remove Saved Job</DialogTitle>
          </DialogHeader>
          <DialogBody>
            <p className="text-sm">
              Remove <span className="font-medium">"{deleteTarget?.title}"</span> from your saved
              jobs?
            </p>
          </DialogBody>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={deleteJobMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUnsaveConfirm}
              disabled={deleteJobMutation.isPending}
              className="bg-red-600 hover:bg-red-700 text-white border-red-600"
            >
              {deleteJobMutation.isPending ? "Removing..." : "Remove"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
