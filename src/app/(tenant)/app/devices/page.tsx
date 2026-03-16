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
  const mins = differenceInMinutes(new Date(), new Date(lastSeen));
  if (mins < 15) return <Badge className="bg-green-100 text-green-700">Online</Badge>;
  if (mins < 60) return <Badge className="bg-yellow-100 text-yellow-700">Idle</Badge>;
  return <Badge variant="destructive">Offline</Badge>;
}

export default function DevicesPage() {
  const [page, setPage] = useState(1);
  const [branchId, setBranchId] = useState("");
  const { data: branchData } = useQuery({ queryKey: ["branches-list"], queryFn: () => branchesApi.list({ per_page: 50 }).then((r) => r.data.data) });
  const branches = branchData ?? [];
  const activeBranch = branchId || branches[0]?.id || "";
  const { data, isLoading } = useQuery({ queryKey: ["devices", activeBranch, page], queryFn: () => devicesApi.list(activeBranch, { page, per_page: 20 }).then((r) => r.data), enabled: !!activeBranch });

  const columns: Column<Device>[] = [
    { header: "Device Code", cell: (r) => <span className="font-mono">{r.device_code}</span> },
    { header: "App Version", cell: (r) => <span>{r.app_version}</span> },
    { header: "Last Seen", cell: (r) => r.last_seen_at ? format(new Date(r.last_seen_at), "MMM d, HH:mm") : "Never" },
    { header: "Health", cell: (r) => healthBadge(r.last_seen_at) },
    { header: "Status", cell: (r) => <Badge variant={r.is_active ? "default" : "secondary"}>{r.is_active ? "Active" : "Inactive"}</Badge> },
  ];

  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-bold">Devices</h1><p className="text-sm text-gray-500">POS device health</p></div>
      <div className="max-w-xs">
        <Select value={activeBranch} onValueChange={(v) => { if (v) setBranchId(v); setPage(1); }}>
          <SelectTrigger><SelectValue placeholder="Select branch" /></SelectTrigger>
          <SelectContent>{branches.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      {activeBranch ? (
        <DataTable columns={columns} data={data?.data ?? []} isLoading={isLoading}
          pagination={data?.pagination ? { page: data.pagination.page, totalPages: data.pagination.total_pages, onPageChange: setPage } : undefined}
          emptyMessage="No devices for this branch." />
      ) : <p className="text-gray-400 text-sm py-8 text-center">Select a branch to view devices.</p>}
    </div>
  );
}
