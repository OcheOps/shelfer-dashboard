"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/lib/api/endpoints";
import { DataTable, type Column } from "@/components/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import type { ImportJob } from "@/types/models";

const statusColor: Record<string, string> = { preview_ready: "bg-blue-100 text-blue-700", committed: "bg-green-100 text-green-700", failed: "bg-red-100 text-red-700" };

export default function AdminImportsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({ queryKey: ["admin-imports", page], queryFn: () => adminApi.listImports({ page, per_page: 20 }).then((r) => r.data) });

  const columns: Column<ImportJob>[] = [
    { header: "Tenant", cell: (r) => <span className="text-sm">{r.tenant_id.slice(0, 8)}...</span> },
    { header: "File", cell: (r) => <span className="text-sm">{r.source_filename}</span> },
    { header: "Status", cell: (r) => <Badge className={statusColor[r.status] ?? ""}>{r.status.replace("_", " ")}</Badge> },
    { header: "Rows", cell: (r) => <span className="text-sm">{r.valid_rows}/{r.total_rows}</span> },
    { header: "Committed", cell: (r) => <span className="text-sm">{r.committed_rows}</span> },
    { header: "Date", cell: (r) => <span className="text-sm text-gray-500">{format(new Date(r.created_at), "MMM d, HH:mm")}</span> },
  ];

  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-bold">Imports</h1><p className="text-sm text-gray-500">Cross-tenant import jobs</p></div>
      <DataTable columns={columns} data={data?.data ?? []} isLoading={isLoading}
        pagination={data?.pagination ? { page: data.pagination.page, totalPages: data.pagination.total_pages, onPageChange: setPage } : undefined} emptyMessage="No imports." />
    </div>
  );
}
