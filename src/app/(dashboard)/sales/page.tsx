"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { salesApi } from "@/lib/api/endpoints";
import { DataTable, type Column } from "@/components/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import type { Sale } from "@/types/models";

function formatCurrency(n: number) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", minimumFractionDigits: 0 }).format(n);
}

export default function SalesPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({
    queryKey: ["sales", page],
    queryFn: async () => {
      const res = await salesApi.list({ page, per_page: 20 });
      return res.data;
    },
  });

  const columns: Column<Sale>[] = [
    {
      header: "Reference",
      cell: (row) => <span className="font-mono text-xs">{row.external_sale_ref || row.id.slice(0, 8)}</span>,
    },
    {
      header: "Amount",
      cell: (row) => <span className="font-medium">{formatCurrency(row.total_amount)}</span>,
      className: "text-right",
    },
    {
      header: "Payment",
      cell: (row) => <Badge variant="outline" className="capitalize">{row.payment_method}</Badge>,
    },
    {
      header: "Status",
      cell: (row) => (
        <Badge variant={row.status === "completed" ? "default" : "secondary"} className="capitalize">
          {row.status}
        </Badge>
      ),
    },
    {
      header: "Sold At",
      cell: (row) => <span className="text-sm text-gray-600">{format(new Date(row.sold_at), "MMM d, yyyy HH:mm")}</span>,
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Sales</h1>
        <p className="text-sm text-gray-500">Sales transaction history</p>
      </div>

      <DataTable
        columns={columns}
        data={(data?.data ?? [])}
        isLoading={isLoading}
        pagination={data?.pagination ? { page: data.pagination.page, totalPages: data.pagination.total_pages, onPageChange: setPage } : undefined}
        emptyMessage="No sales recorded yet."
      />
    </div>
  );
}
