"use client";

import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { importsApi } from "@/lib/api/endpoints";
import { getApiError } from "@/lib/api/client";
import { DataTable, type Column } from "@/components/tables/data-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Upload, FileSpreadsheet, Loader2 } from "lucide-react";
import { format } from "date-fns";
import type { ImportJob, ImportJobRow } from "@/types/models";

const statusColors: Record<string, string> = { preview_ready: "bg-blue-100 text-blue-700", committed: "bg-green-100 text-green-700", failed: "bg-red-100 text-red-700" };

export default function ImportsPage() {
  const [page, setPage] = useState(1);
  const [selectedJob, setSelectedJob] = useState<ImportJob | null>(null);
  const [rowFilter, setRowFilter] = useState<string>("");
  const [rowPage, setRowPage] = useState(1);
  const fileRef = useRef<HTMLInputElement>(null);
  const qc = useQueryClient();

  const { data: jobs, isLoading } = useQuery({ queryKey: ["imports", page], queryFn: () => importsApi.list({ page, per_page: 10 }).then((r) => r.data) });
  const { data: rows } = useQuery({ queryKey: ["import-rows", selectedJob?.id, rowFilter, rowPage], queryFn: () => importsApi.getRows(selectedJob!.id, { page: rowPage, per_page: 20, status: rowFilter || undefined }).then((r) => r.data), enabled: !!selectedJob });

  const upload = useMutation({
    mutationFn: async (file: File) => {
      const fd = new FormData(); fd.append("file", file);
      return importsApi.upload(fd).then((r) => r.data.data);
    },
    onSuccess: (job) => { qc.invalidateQueries({ queryKey: ["imports"] }); toast.success(`Parsed ${job.total_rows} rows (${job.valid_rows} valid)`); setSelectedJob(job); },
    onError: (e) => toast.error(getApiError(e).message),
  });

  const commit = useMutation({
    mutationFn: () => importsApi.commit(selectedJob!.id).then((r) => r.data.data),
    onSuccess: (job) => { qc.invalidateQueries({ queryKey: ["imports"] }); qc.invalidateQueries({ queryKey: ["products"] }); qc.invalidateQueries({ queryKey: ["inventory"] }); qc.invalidateQueries({ queryKey: ["low-stock-widget"] }); toast.success(`${job.committed_rows} products imported`); setSelectedJob(job); },
    onError: (e) => toast.error(getApiError(e).message),
  });

  const columns: Column<ImportJob>[] = [
    { header: "File", cell: (r) => <div className="flex items-center gap-2"><FileSpreadsheet className="h-4 w-4 text-gray-400" /><span className="text-sm">{r.source_filename}</span></div> },
    { header: "Status", cell: (r) => <Badge className={statusColors[r.status] ?? ""}>{r.status.replace("_", " ")}</Badge> },
    { header: "Rows", cell: (r) => <span className="text-sm">{r.valid_rows}/{r.total_rows} valid</span> },
    { header: "Committed", cell: (r) => <span className="text-sm">{r.committed_rows}</span> },
    { header: "Date", cell: (r) => <span className="text-sm text-gray-500">{format(new Date(r.created_at), "MMM d, HH:mm")}</span> },
    { header: "", cell: (r) => <Button variant="ghost" size="sm" onClick={() => { setSelectedJob(r); setRowFilter(""); setRowPage(1); }}>View</Button>, className: "w-16" },
  ];

  const rowColumns: Column<ImportJobRow>[] = [
    { header: "#", cell: (r) => <span className="text-xs text-gray-400">{r.row_number}</span> },
    { header: "Name", cell: (r) => <span className="text-sm">{(r.normalized_data as Record<string, string>)?.name ?? "-"}</span> },
    { header: "SKU", cell: (r) => <span className="font-mono text-xs">{(r.normalized_data as Record<string, string>)?.sku ?? "-"}</span> },
    { header: "Status", cell: (r) => <Badge variant={r.status === "valid" || r.status === "imported" ? "default" : "destructive"}>{r.status}</Badge> },
    { header: "Errors", cell: (r) => r.error_messages?.length > 0 ? <span className="text-xs text-red-600">{r.error_messages[0]}</span> : null },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Product Import</h1><p className="text-sm text-gray-500">Import products from CSV</p></div>
        <div>
          <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={(e) => { if (e.target.files?.[0]) upload.mutate(e.target.files[0]); }} />
          <Button onClick={() => fileRef.current?.click()} className="bg-emerald-600 hover:bg-emerald-700" disabled={upload.isPending}>
            {upload.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}Upload CSV
          </Button>
        </div>
      </div>

      <DataTable columns={columns} data={jobs?.data ?? []} isLoading={isLoading}
        pagination={jobs?.pagination ? { page: jobs.pagination.page, totalPages: jobs.pagination.total_pages, onPageChange: setPage } : undefined}
        emptyMessage="No imports yet. Upload a CSV to get started." />

      <Dialog open={!!selectedJob} onOpenChange={(v) => !v && setSelectedJob(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedJob?.source_filename}</DialogTitle>
            <div className="flex gap-2 mt-1">
              <Badge className={statusColors[selectedJob?.status ?? ""] ?? ""}>{selectedJob?.status?.replace("_", " ")}</Badge>
              <span className="text-sm text-gray-500">{selectedJob?.valid_rows}/{selectedJob?.total_rows} valid</span>
            </div>
          </DialogHeader>
          <div className="flex gap-2 mb-2">
            {["", "valid", "invalid", "imported"].map((f) => (
              <Button key={f} variant={rowFilter === f ? "default" : "outline"} size="sm" onClick={() => { setRowFilter(f); setRowPage(1); }}>
                {f || "All"}
              </Button>
            ))}
            {selectedJob?.status === "preview_ready" && selectedJob.valid_rows > 0 && (
              <Button size="sm" className="ml-auto bg-emerald-600 hover:bg-emerald-700" onClick={() => commit.mutate()} disabled={commit.isPending}>
                {commit.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Commit {selectedJob.valid_rows} rows
              </Button>
            )}
          </div>
          <DataTable columns={rowColumns} data={rows?.data ?? []} isLoading={!rows}
            pagination={rows?.pagination ? { page: rows.pagination.page, totalPages: rows.pagination.total_pages, onPageChange: setRowPage } : undefined} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
