"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/lib/api/endpoints";
import { DataTable, type Column } from "@/components/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import type { AdminDeviceRow } from "@/types/models";

const healthColor: Record<string, string> = { healthy: "bg-green-100 text-green-700", stale: "bg-yellow-100 text-yellow-700", offline: "bg-red-100 text-red-700", never_seen: "bg-gray-100 text-gray-500" };

export default function AdminDevicesPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({ queryKey: ["admin-devices", page], queryFn: () => adminApi.listDevices({ page, per_page: 20 }).then((r) => r.data) });

  const columns: Column<AdminDeviceRow>[] = [
    { header: "Tenant", cell: (r) => <span className="text-sm">{r.tenant_name}</span> },
    { header: "Branch", cell: (r) => <span className="text-sm">{r.branch_name}</span> },
    { header: "Device", cell: (r) => <span className="font-mono text-sm">{r.device_code}</span> },
    { header: "Version", cell: (r) => <span className="text-sm">{r.app_version}</span> },
    { header: "Last Seen", cell: (r) => r.last_seen_at ? <span className="text-sm">{format(new Date(r.last_seen_at), "MMM d, HH:mm")}</span> : <span className="text-gray-400 text-sm">Never</span> },
    { header: "Health", cell: (r) => <Badge className={healthColor[r.health] ?? ""}>{r.health.replace("_", " ")}</Badge> },
  ];

  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-bold">Devices</h1><p className="text-sm text-gray-500">Cross-tenant device health</p></div>
      <DataTable columns={columns} data={data?.data ?? []} isLoading={isLoading}
        pagination={data?.pagination ? { page: data.pagination.page, totalPages: data.pagination.total_pages, onPageChange: setPage } : undefined} emptyMessage="No devices." />
    </div>
  );
}
