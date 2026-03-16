"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { adminApi } from "@/lib/api/endpoints";
import { DataTable, type Column } from "@/components/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { format } from "date-fns";
import type { AdminTenantRow } from "@/types/models";

export default function AdminTenantsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const router = useRouter();

  const { data, isLoading } = useQuery({ queryKey: ["admin-tenants", page, search], queryFn: () => adminApi.listTenants({ page, per_page: 20, search: search || undefined }).then((r) => r.data) });

  const columns: Column<AdminTenantRow>[] = [
    { header: "Tenant", cell: (r) => <span className="font-medium cursor-pointer hover:underline" onClick={() => router.push(`/admin/tenants/${r.id}`)}>{r.name}</span> },
    { header: "Tier", cell: (r) => <Badge variant="outline" className="capitalize">{r.subscription_tier.replace("_", " ")}</Badge> },
    { header: "Status", cell: (r) => <Badge variant={r.subscription_status === "active" ? "default" : "secondary"} className="capitalize">{r.subscription_status}</Badge> },
    { header: "Branches", cell: (r) => <span>{r.branch_count}</span> },
    { header: "Users", cell: (r) => <span>{r.user_count}</span> },
    { header: "Devices", cell: (r) => <span>{r.active_device_count}</span> },
    { header: "Created", cell: (r) => <span className="text-sm text-gray-500">{format(new Date(r.created_at), "MMM d, yyyy")}</span> },
  ];

  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-bold">Tenants</h1><p className="text-sm text-gray-500">All registered tenants</p></div>
      <div className="relative max-w-sm"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" /><Input placeholder="Search tenants..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="pl-9" /></div>
      <DataTable columns={columns} data={data?.data ?? []} isLoading={isLoading}
        pagination={data?.pagination ? { page: data.pagination.page, totalPages: data.pagination.total_pages, onPageChange: setPage } : undefined} emptyMessage="No tenants found." />
    </div>
  );
}
