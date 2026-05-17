import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "@/stores/store";
import { Plus, Trash2, Wand2, X, KeyRound, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
import { Breadcrumb } from "@/components/common/Breadcrumb";
import PageTitle from "@/components/common/PageTitle";
import { LoadingOverlay } from "@/components/common/LoadingOverlay";
import { useSuccessToast } from "@/hooks/useSuccessToast";
import { CvKeywordCategory } from "@/models/cv";
import { cvService } from "@/services/cvService";
import {
  useKeywords,
  usePutKeywordsMutation,
  useDeleteKeywordsMutation,
  useExtractKeywordsMutation,
} from "@/hooks/useKeywords";

interface KeywordRow {
  _localId: string;
  keyword: string;
  category: CvKeywordCategory | "";
  score: number;
}

const CATEGORIES: { value: CvKeywordCategory; label: string; dot: string; badge: string }[] = [
  {
    value: CvKeywordCategory.LANGUAGE,
    label: "Language",
    dot: "bg-indigo-500",
    badge: "bg-indigo-100 text-indigo-700 border border-indigo-200",
  },
  {
    value: CvKeywordCategory.TOOL,
    label: "Tool",
    dot: "bg-emerald-500",
    badge: "bg-emerald-100 text-emerald-700 border border-emerald-200",
  },
  {
    value: CvKeywordCategory.DOMAIN,
    label: "Domain",
    dot: "bg-violet-500",
    badge: "bg-violet-100 text-violet-700 border border-violet-200",
  },
  {
    value: CvKeywordCategory.SKILL,
    label: "Skill",
    dot: "bg-amber-500",
    badge: "bg-amber-100 text-amber-700 border border-amber-200",
  },
];

const SCORES = [0, 1, 2, 3, 4, 5];

function newRow(): KeywordRow {
  return { _localId: crypto.randomUUID(), keyword: "", category: "", score: 0 };
}

function toRow(kw: {
  keyword: string;
  category: CvKeywordCategory;
  score: number;
}): KeywordRow {
  return {
    _localId: crypto.randomUUID(),
    keyword: kw.keyword,
    category: kw.category,
    score: kw.score,
  };
}

function getDuplicateIndices(rows: KeywordRow[]): Set<number> {
  const seen = new Map<string, number>();
  const dupes = new Set<number>();
  rows.forEach((row, idx) => {
    const key = row.keyword.trim().toLowerCase();
    if (!key) return;
    if (seen.has(key)) {
      dupes.add(idx);
      dupes.add(seen.get(key)!);
    } else {
      seen.set(key, idx);
    }
  });
  return dupes;
}

function getCategoryMeta(value: CvKeywordCategory | "") {
  return CATEGORIES.find((c) => c.value === value);
}

export default function Keywords() {
  const userData = useSelector((state: RootState) => state.auth.user);
  const hasCv = !!userData?.cvFilePath;

  const { data, isLoading } = useKeywords();
  const putMutation = usePutKeywordsMutation();
  const deleteMutation = useDeleteKeywordsMutation();
  const extractMutation = useExtractKeywordsMutation();
  const { showSuccessToast } = useSuccessToast();

  const [rows, setRows] = useState<KeywordRow[]>([]);
  const [isEdit, setIsEdit] = useState(false);
  const [isClearDialogOpen, setIsClearDialogOpen] = useState(false);
  const fetchedRows = useRef<KeywordRow[]>([]);
  const initialized = useRef(false);

  const syncFromApi = (apiRows: KeywordRow[]) => {
    fetchedRows.current = apiRows;
    setRows(apiRows);
  };

  useEffect(() => {
    if (!initialized.current && data?.data) {
      initialized.current = true;
      const mapped = data.data.map(toRow);
      syncFromApi(mapped);
    }
  }, [data]);

  const duplicates = getDuplicateIndices(rows);

  const isRowValid = (row: KeywordRow, idx: number) =>
    row.keyword.trim() !== "" && row.category !== "" && !duplicates.has(idx);

  const isFormValid =
    rows.length > 0 && rows.every((row, idx) => isRowValid(row, idx));

  const isBusy =
    putMutation.isPending ||
    deleteMutation.isPending ||
    extractMutation.isPending;

  const updateRow = (
    localId: string,
    updates: Partial<Omit<KeywordRow, "_localId">>,
  ) => {
    setRows((prev) =>
      prev.map((r) => (r._localId === localId ? { ...r, ...updates } : r)),
    );
  };

  const deleteRow = (localId: string) => {
    setRows((prev) => prev.filter((r) => r._localId !== localId));
  };

  const addRow = () => setRows((prev) => [...prev, newRow()]);

  const handleCancel = () => {
    setRows(fetchedRows.current);
    setIsEdit(false);
  };

  const handleExtract = async () => {
    try {
      const result = await extractMutation.mutateAsync();
      const fresh = await cvService.getKeywords();
      const mapped = fresh.data.map(toRow);
      syncFromApi(mapped);
      initialized.current = true;
      setIsEdit(false);
      showSuccessToast(
        `Extracted ${result.data.extracted} keyword${result.data.extracted !== 1 ? "s" : ""} from CV.`,
      );
    } catch (e) {
      console.error("Extract error:", e);
    }
  };

  const handleSave = async () => {
    if (!isFormValid) return;
    try {
      await putMutation.mutateAsync(
        rows.map((r) => ({
          keyword: r.keyword.trim(),
          category: r.category as CvKeywordCategory,
          score: r.score,
        })),
      );
      const fresh = await cvService.getKeywords();
      const mapped = fresh.data.map(toRow);
      syncFromApi(mapped);
      setIsEdit(false);
      showSuccessToast("Keywords saved successfully.");
    } catch (e) {
      console.error("Save error:", e);
    }
  };

  const handleClearAll = async () => {
    try {
      const result = await deleteMutation.mutateAsync();
      syncFromApi([]);
      setIsEdit(false);
      setIsClearDialogOpen(false);
      showSuccessToast(
        `Cleared ${result.data.deleted} keyword${result.data.deleted !== 1 ? "s" : ""}.`,
      );
    } catch (e) {
      console.error("Clear error:", e);
    }
  };

  return (
    <div>
      <Breadcrumb items={[{ label: "My Keywords" }]} />

      <div className="mb-6">
        <PageTitle title="My Keywords" />
      </div>

      <div className="relative">
        <LoadingOverlay visible={isBusy} />

        <div className="rounded-lg shadow-small border border-border">
          {/* Header */}
          <div className="p-4 gradient-card shadow-sm flex justify-between items-center rounded-t-lg gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <h3 className="font-semibold">Keywords</h3>
              <Badge variant="outline">{rows.length}</Badge>
            </div>
            <div className="flex items-center gap-3">
              {hasCv && !isEdit && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleExtract}
                  disabled={isBusy}
                >
                  <Wand2 className="w-4 h-4" />
                  {extractMutation.isPending ? "Extracting..." : "Extract from CV"}
                </Button>
              )}
              {!isEdit && (
                <>
                  <span title="Edit">
                    <Edit
                      onClick={() => setIsEdit(true)}
                      className="size-4 text-foreground hover:text-foreground/80 cursor-pointer"
                    />
                  </span>
                  <span title="Clear All">
                    <Trash2
                      onClick={() => rows.length > 0 && !isBusy && setIsClearDialogOpen(true)}
                      className={`size-4 transition-colors ${rows.length === 0 || isBusy ? "text-foreground/30 cursor-not-allowed" : "text-red-500 hover:text-red-700 cursor-pointer"}`}
                    />
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Body */}
          {isLoading ? (
            <div className="flex items-center justify-center py-16 text-foreground/50 text-sm">
              Loading keywords...
            </div>
          ) : rows.length === 0 && !isEdit ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3 text-foreground/50">
              <KeyRound className="w-10 h-10" />
              <p className="font-medium">No keywords yet</p>
              <p className="text-sm text-center px-4">
                {hasCv
                  ? "Extract keywords from your CV or click Edit to add them manually."
                  : <>Click Edit to add keywords, or upload a CV in your <Link to="/profile" className="text-accent underline underline-offset-2 hover:opacity-80">profile</Link> to enable auto-extraction.</>}
              </p>
            </div>
          ) : isEdit ? (
            /* ── Edit mode ── */
            <div className="p-4">
              {/* Column headers */}
              <div className="hidden md:grid grid-cols-[2rem_1fr_170px_120px_2.5rem] gap-2 px-2 mb-2 text-xs text-foreground/50 uppercase tracking-wide">
                <span>#</span>
                <span>Keyword</span>
                <span>Category</span>
                <span>Score (0–5)</span>
                <span />
              </div>

              <div className="space-y-2 overflow-x-auto">
                {rows.map((row, idx) => {
                  const isDup = duplicates.has(idx);
                  const keywordInvalid =
                    row.keyword.trim() === "" && row.keyword !== "";
                  const categoryInvalid =
                    row.category === "" && row.keyword.trim() !== "";

                  return (
                    <div key={row._localId}>
                      <div className="grid grid-cols-[2rem_1fr_170px_120px_2.5rem] gap-2 items-center min-w-[480px]">
                        <span className="text-sm text-foreground/50 text-center select-none">
                          {idx + 1}
                        </span>

                        <Input
                          value={row.keyword}
                          onChange={(e) =>
                            updateRow(row._localId, { keyword: e.target.value })
                          }
                          placeholder="e.g. python"
                          className={
                            isDup || keywordInvalid ? "border-red-500!" : ""
                          }
                          disabled={isBusy}
                          aria-label={`Keyword ${idx + 1}`}
                        />

                        <Select
                          value={row.category}
                          onValueChange={(val) =>
                            updateRow(row._localId, {
                              category: val as CvKeywordCategory,
                            })
                          }
                          disabled={isBusy}
                        >
                          <SelectTrigger
                            className={categoryInvalid ? "border-red-500!" : ""}
                            aria-label={`Category for keyword ${idx + 1}`}
                          >
                            <SelectValue placeholder="Category" />
                          </SelectTrigger>
                          <SelectContent>
                            {CATEGORIES.map((c) => (
                              <SelectItem key={c.value} value={c.value}>
                                <span className="flex items-center gap-2">
                                  <span
                                    className={`w-2 h-2 rounded-full ${c.dot} shrink-0`}
                                  />
                                  {c.label}
                                </span>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>

                        <Select
                          value={String(row.score)}
                          onValueChange={(val) =>
                            updateRow(row._localId, { score: Number(val) })
                          }
                          disabled={isBusy}
                        >
                          <SelectTrigger
                            aria-label={`Score for keyword ${idx + 1}`}
                          >
                            <SelectValue>{row.score}</SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            {SCORES.map((s) => (
                              <SelectItem key={s} value={String(s)}>
                                {s}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>

                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => deleteRow(row._localId)}
                          disabled={isBusy}
                          className="p-0 h-9 w-9 hover:text-red-500"
                          aria-label={`Remove keyword ${idx + 1}`}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>

                      {isDup && (
                        <p className="text-xs text-red-400 mt-1 ml-10">
                          Duplicate keyword — each keyword must be unique.
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Add New + local Clear All */}
              <div className="mt-4 flex justify-between items-center">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={addRow}
                  disabled={isBusy}
                >
                  <Plus className="w-4 h-4" />
                  Add New
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setRows([])}
                  disabled={isBusy || rows.length === 0}
                  className="text-red-500 border-red-500/50 hover:bg-red-500 hover:text-white hover:border-red-500"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear All
                </Button>
              </div>
            </div>
          ) : (
            /* ── View mode ── */
            <div className="p-4 overflow-x-auto">
              <div className="hidden md:grid grid-cols-[2rem_1fr_160px_80px] gap-4 px-3 mb-2 text-xs text-foreground/50 uppercase tracking-wide">
                <span>#</span>
                <span>Keyword</span>
                <span>Category</span>
                <span>Score</span>
              </div>

              <div className="space-y-1">
                {rows.map((row, idx) => {
                  const meta = getCategoryMeta(row.category);
                  return (
                    <div
                      key={row._localId}
                      className="grid grid-cols-[2rem_1fr_160px_80px] gap-4 items-center px-3 py-2 rounded-md hover:bg-muted/40 transition-colors min-w-[380px]"
                    >
                      <span className="text-sm text-foreground/50 text-center select-none">
                        {idx + 1}
                      </span>
                      <span className="text-sm font-medium">{row.keyword}</span>
                      {meta ? (
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium w-fit ${meta.badge}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${meta.dot} shrink-0`}
                          />
                          {meta.label}
                        </span>
                      ) : (
                        <span className="text-sm text-foreground/40">—</span>
                      )}
                      <span className="text-sm text-foreground/70">{row.score}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Footer */}
          {isEdit && (
            <div className="flex items-center justify-end p-4 border-t border-border">
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleCancel} disabled={isBusy}>
                  Cancel
                </Button>
                <Button onClick={handleSave} disabled={!isFormValid || isBusy}>
                  {putMutation.isPending ? "Saving..." : "Save"}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Clear All Confirmation */}
      <Dialog
        open={isClearDialogOpen}
        onOpenChange={(open) => {
          if (!deleteMutation.isPending) setIsClearDialogOpen(open);
        }}
        size="sm"
      >
        <DialogContent
          onClose={() => {
            if (!deleteMutation.isPending) setIsClearDialogOpen(false);
          }}
        >
          <DialogHeader>
            <DialogTitle>Clear All Keywords</DialogTitle>
          </DialogHeader>
          <DialogBody>
            <p className="text-sm">
              This will permanently delete all your CV keywords. Your job search
              results will no longer be personalised until you add new keywords.
            </p>
          </DialogBody>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsClearDialogOpen(false)}
              disabled={deleteMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={handleClearAll}
              disabled={deleteMutation.isPending}
              className="bg-red-600 hover:bg-red-700 text-white border-red-600"
            >
              {deleteMutation.isPending ? "Clearing..." : "Clear All"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
