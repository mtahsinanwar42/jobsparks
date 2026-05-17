import { useState, useMemo } from "react";
import { Building2, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb } from "@/components/common/Breadcrumb";
import PageTitle from "@/components/common/PageTitle";
import { LoadingOverlay } from "@/components/common/LoadingOverlay";
import { useSponsors } from "@/hooks/useSponsors";

const PAGE_SIZE = 100;

export default function Sponsors() {
  const [search, setSearch] = useState("");
  const { data, isLoading, isError } = useSponsors();

  const sponsors = data?.data ?? [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return sponsors;
    return sponsors.filter((s) => s.toLowerCase().includes(q));
  }, [sponsors, search]);

  const displayed = search.trim() ? filtered : filtered.slice(0, PAGE_SIZE);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 flex flex-col gap-6">
      <Breadcrumb items={[{ label: "Recognized Job Sponsors (NL)" }]} />

      <div className="flex flex-col gap-1">
        <PageTitle title="Recognized Job Sponsors (NL)" />
        <p className="text-sm text-muted-foreground">
          Updated IND-recognized organisations authorised to sponsor skilled workers for the Netherlands.
        </p>
      </div>

      {isLoading && <LoadingOverlay message="Loading sponsors..." />}

      {isError && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-6 text-center text-sm text-destructive">
          Failed to load sponsors. Please try again later.
        </div>
      )}

      {!isLoading && !isError && (
        <>
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            <div className="relative w-full sm:max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search organisations"
                className="pl-9 pr-9"
              />
              {search && (
                <span
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 text-sm text-muted-foreground shrink-0">
              Showing
              <Badge variant="secondary">
                {search.trim()
                  ? `${filtered.length.toLocaleString()} / ${sponsors.length.toLocaleString()}`
                  : `${Math.min(PAGE_SIZE, sponsors.length).toLocaleString()} of ${sponsors.length.toLocaleString()}`}
              </Badge>
              organisations
            </div>
          </div>

          {displayed.length === 0 ? (
            <div className="rounded-xl border border-border bg-card p-10 text-center text-muted-foreground text-sm">
              No sponsors match &quot;{search}&quot;.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {displayed.map((name) => (
                <div
                  key={name}
                  className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm hover:bg-accent transition-colors"
                >
                  <Building2 className="w-4 h-4 shrink-0 text-indigo-400" />
                  <span className="truncate" title={name}>
                    {name}
                  </span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
