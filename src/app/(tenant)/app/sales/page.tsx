"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { salesApi } from "@/lib/api/endpoints";
import { DataTable, type Column } from "@/components/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import type { Sale } from "@/types/models";

function fmt(n: number) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", minimumFractionDigits: 0 }).format(n);
}

export default function SalesPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({
    queryKey: ["sales", page],
    queryFn: () => salesApi.list({ page, per_page: 20 }).then((r) => r.data),
  });

  const columns: Column<Sale>[] = [
    { header: "Reference", cell: (r) => <span className="font-mono text-xs">{r.external_sale_ref || r.id.slice(0, 8)}</span> },
    { header: "Amount", cell: (r) => <span className="font-medium">{fmt(r.total_amount)}</span>, className: "text-right" },
    { header: "Payment", cell: (r) => <Badge variant="outline" className="capitalize">{r.payment_method}</Badge> },
    { header: "Status", cell: (r) => <Badge variant={r.status === "completed" ? "default" : "secondary"} className="capitalize">{r.status}</Badge> },
    { header: "Sold At", cell: (r) => <span className="text-sm text-gray-600">{format(new Date(r.sold_at), "MMM d, yyyy HH:mm")}</span> },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Sales</h1>
        <p className="text-sm text-gray-500">Transaction history</p>
      </div>
      <DataTable columns={columns} data={data?.data ?? []} isLoading={isLoading}
        pagination={data?.pagination ? { page: data.pagination.page, totalPages: data.pagination.total_pages, onPageChange: setPage } : undefined}
        emptyMessage="No sales recorded yet." />
    </div>
  );
}
