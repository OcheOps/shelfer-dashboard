"use client";

import { useState } from "react";
import {
  useProducts,
  useCreateProduct,
  useUpdateProduct,
  useDeactivateProduct,
} from "@/lib/hooks/use-products";
import { DataTable, type Column } from "@/components/tables/data-table";
import { ProductFormDialog } from "@/components/forms/product-form";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plus, MoreHorizontal, Search, Pencil, XCircle } from "lucide-react";
import type { Product } from "@/types/models";

function formatPrice(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
  }).format(amount);
}

export default function ProductsPage() {
  const [page, setPage] = useState(1);
  const [showCreate, setShowCreate] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [search, setSearch] = useState("");

  const { data, isLoading } = useProducts(page);
  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();
  const deactivateMutation = useDeactivateProduct();

  const products = (data?.data ?? []).filter(
    (p) =>
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase())
  );

  const columns: Column<Product>[] = [
    {
      header: "Product",
      cell: (row) => (
        <div>
          <div className="font-medium">{row.name}</div>
          <div className="text-xs text-gray-500">{row.sku}</div>
        </div>
      ),
    },
    { header: "Category", accessorKey: "category" },
    {
      header: "Price",
      cell: (row) => formatPrice(row.base_price),
      className: "text-right",
    },
    {
      header: "Reorder Level",
      accessorKey: "reorder_level",
      className: "text-right",
    },
    {
      header: "Status",
      cell: (row) => (
        <Badge variant={row.is_active ? "default" : "secondary"}>
          {row.is_active ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    {
      header: "",
      cell: (row) => (
        <DropdownMenu>
          <DropdownMenuTrigger className="inline-flex items-center justify-center h-8 w-8 rounded-md hover:bg-gray-100">
            <MoreHorizontal className="h-4 w-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setEditProduct(row)}>
              <Pencil className="mr-2 h-3.5 w-3.5" />
              Edit
            </DropdownMenuItem>
            {row.is_active && (
              <DropdownMenuItem
                onClick={() => deactivateMutation.mutate(row.id)}
                className="text-red-600"
              >
                <XCircle className="mr-2 h-3.5 w-3.5" />
                Deactivate
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
      className: "w-12",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Products</h1>
          <p className="text-sm text-gray-500">
            Manage your product catalog
          </p>
        </div>
        <Button
          onClick={() => setShowCreate(true)}
          className="bg-emerald-600 hover:bg-emerald-700"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Product
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <Input
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <DataTable
        columns={columns}
        data={products}
        isLoading={isLoading}
        pagination={
          data?.pagination
            ? {
                page: data.pagination.page,
                totalPages: data.pagination.total_pages,
                onPageChange: setPage,
              }
            : undefined
        }
        emptyMessage="No products found. Add your first product."
      />

      <ProductFormDialog
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onSubmit={(formData) => {
          createMutation.mutate(formData, {
            onSuccess: () => setShowCreate(false),
          });
        }}
        isLoading={createMutation.isPending}
      />

      <ProductFormDialog
        key={editProduct?.id}
        open={!!editProduct}
        onClose={() => setEditProduct(null)}
        product={editProduct}
        onSubmit={(formData) => {
          if (editProduct) {
            updateMutation.mutate(
              { id: editProduct.id, data: { ...formData, is_active: editProduct.is_active } },
              { onSuccess: () => setEditProduct(null) }
            );
          }
        }}
        isLoading={updateMutation.isPending}
      />
    </div>
  );
}
