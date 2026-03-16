"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/lib/api/endpoints";
import { DataTable, type Column } from "@/components/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import type { AdminSyncEventRow } from "@/types/models";

export default function SyncFailuresPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({ queryKey: ["admin-sync", page], queryFn: () => adminApi.listSyncEvents({ page, per_page: 20 }).then((r) => r.data) });

  const columns: Column<AdminSyncEventRow>[] = [
    { header: "Tenant", cell: (r) => <span className="text-sm">{r.tenant_name}</span> },
    { header: "Branch", cell: (r) => <span className="text-sm">{r.branch_name}</span> },
    { header: "Device", cell: (r) => <span className="font-mono text-xs">{r.device_code}</span> },
    { header: "Event Type", cell: (r) => <Badge variant="outline" className="text-xs">{r.event_type}</Badge> },
    { header: "Error", cell: (r) => <span className="text-xs text-red-600 max-w-xs truncate block">{r.error_message}</span> },
    { header: "Time", cell: (r) => <span className="text-sm text-gray-500">{format(new Date(r.received_at), "MMM d, HH:mm")}</span> },
  ];

  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-bold">Sync Failures</h1><p className="text-sm text-gray-500">Failed sync events across all tenants</p></div>
      <DataTable columns={columns} data={data?.data ?? []} isLoading={isLoading}
        pagination={data?.pagination ? { page: data.pagination.page, totalPages: data.pagination.total_pages, onPageChange: setPage } : undefined} emptyMessage="No sync failures." />
    </div>
  );
}
