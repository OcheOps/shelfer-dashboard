"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { devicesApi, branchesApi } from "@/lib/api/endpoints";
import { DataTable, type Column } from "@/components/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { differenceInMinutes, format } from "date-fns";
import type { Device } from "@/types/models";

function healthBadge(lastSeen: string | null) {
  if (!lastSeen) return <Badge variant="secondary">Never seen</Badge>;
  const minutes = differenceInMinutes(new Date(), new Date(lastSeen));
  if (minutes < 15) return <Badge className="bg-green-100 text-green-700">Online</Badge>;
  if (minutes < 60) return <Badge className="bg-yellow-100 text-yellow-700">Idle</Badge>;
  return <Badge variant="destructive">Offline</Badge>;
}

export default function DevicesPage() {
  const [page, setPage] = useState(1);
  const [branchId, setBranchId] = useState("");

  const { data: branchData } = useQuery({
    queryKey: ["branches-list"],
    queryFn: async () => {
      const res = await branchesApi.list({ per_page: 50 });
      return res.data.data;
    },
  });

  const branches = branchData ?? [];
  const activeBranchId = branchId || branches[0]?.id || "";

  const { data, isLoading } = useQuery({
    queryKey: ["devices", activeBranchId, page],
    queryFn: async () => {
      const res = await devicesApi.list(activeBranchId, { page, per_page: 20 });
      return res.data;
    },
    enabled: !!activeBranchId,
  });

  const columns: Column<Device>[] = [
    { header: "Device Code", cell: (row) => <span className="font-mono">{row.device_code}</span> },
    { header: "App Version", accessorKey: "app_version" },
    {
      header: "Last Seen",
      cell: (row) => row.last_seen_at ? format(new Date(row.last_seen_at), "MMM d, HH:mm") : "Never",
    },
    { header: "Health", cell: (row) => healthBadge(row.last_seen_at) },
    {
      header: "Status",
      cell: (row) => <Badge variant={row.is_active ? "default" : "secondary"}>{row.is_active ? "Active" : "Inactive"}</Badge>,
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Devices</h1>
        <p className="text-sm text-gray-500">POS device health and sync status</p>
      </div>

      <div className="max-w-xs">
        <Select value={activeBranchId} onValueChange={(v) => { if (v) setBranchId(v); setPage(1); }}>
          <SelectTrigger><SelectValue placeholder="Select branch" /></SelectTrigger>
          <SelectContent>
            {branches.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {activeBranchId ? (
        <DataTable
          columns={columns}
          data={(data?.data ?? [])}
          isLoading={isLoading}
          pagination={data?.pagination ? { page: data.pagination.page, totalPages: data.pagination.total_pages, onPageChange: setPage } : undefined}
          emptyMessage="No devices registered for this branch."
        />
      ) : (
        <p className="text-gray-400 text-sm py-8 text-center">Select a branch to view devices.</p>
      )}
    </div>
  );
}
