"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { productsApi } from "@/lib/api/endpoints";
import { getApiError } from "@/lib/api/client";
import { DataTable, type Column } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { Plus, MoreHorizontal, Search, Pencil, XCircle, Loader2 } from "lucide-react";
import type { Product } from "@/types/models";

function fmt(n: number) { return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", minimumFractionDigits: 0 }).format(n); }

export default function ProductsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [form, setForm] = useState({ name: "", sku: "", barcode: "", category: "", base_price: 0, cost_price: 0, reorder_level: 0 });
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({ queryKey: ["products", page], queryFn: () => productsApi.list({ page, per_page: 20 }).then((r) => r.data) });

  const products = (data?.data ?? []).filter(
    (p) => !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase())
  );

  const createMutation = useMutation({
    mutationFn: () => productsApi.create(form),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["products"] }); toast.success("Product created"); setShowCreate(false); resetForm(); },
    onError: (e) => toast.error(getApiError(e).message),
  });

  const updateMutation = useMutation({
    mutationFn: () => productsApi.update(editProduct!.id, { ...form, is_active: editProduct!.is_active }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["products"] }); toast.success("Product updated"); setEditProduct(null); resetForm(); },
    onError: (e) => toast.error(getApiError(e).message),
  });

  const deactivateMutation = useMutation({
    mutationFn: (id: string) => productsApi.deactivate(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["products"] }); toast.success("Product deactivated"); },
  });

  function resetForm() { setForm({ name: "", sku: "", barcode: "", category: "", base_price: 0, cost_price: 0, reorder_level: 0 }); }
  function openEdit(p: Product) { setForm({ name: p.name, sku: p.sku, barcode: p.barcode, category: p.category, base_price: p.base_price, cost_price: p.cost_price, reorder_level: p.reorder_level }); setEditProduct(p); }

  const columns: Column<Product>[] = [
    { header: "Product", cell: (r) => <div><div className="font-medium">{r.name}</div><div className="text-xs text-gray-500">{r.sku}</div></div> },
    { header: "Category", cell: (r) => <span className="text-sm">{r.category}</span> },
    { header: "Price", cell: (r) => fmt(r.base_price), className: "text-right" },
    { header: "Reorder", cell: (r) => <span>{r.reorder_level}</span>, className: "text-right" },
    { header: "Status", cell: (r) => <Badge variant={r.is_active ? "default" : "secondary"}>{r.is_active ? "Active" : "Inactive"}</Badge> },
    { header: "", cell: (r) => (
      <DropdownMenu>
        <DropdownMenuTrigger className="inline-flex items-center justify-center h-8 w-8 rounded-md hover:bg-gray-100"><MoreHorizontal className="h-4 w-4" /></DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => openEdit(r)}><Pencil className="mr-2 h-3.5 w-3.5" />Edit</DropdownMenuItem>
          {r.is_active && <DropdownMenuItem onClick={() => deactivateMutation.mutate(r.id)} className="text-red-600"><XCircle className="mr-2 h-3.5 w-3.5" />Deactivate</DropdownMenuItem>}
        </DropdownMenuContent>
      </DropdownMenu>
    ), className: "w-12" },
  ];

  const isEdit = !!editProduct;
  const dialogOpen = showCreate || isEdit;
  const dialogClose = () => { setShowCreate(false); setEditProduct(null); resetForm(); };
  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); isEdit ? updateMutation.mutate() : createMutation.mutate(); };
  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Products</h1><p className="text-sm text-gray-500">Manage your product catalog</p></div>
        <Button onClick={() => setShowCreate(true)} className="bg-emerald-600 hover:bg-emerald-700"><Plus className="mr-2 h-4 w-4" />Add Product</Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <Input placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>

      <DataTable columns={columns} data={products} isLoading={isLoading}
        pagination={data?.pagination ? { page: data.pagination.page, totalPages: data.pagination.total_pages, onPageChange: setPage } : undefined}
        emptyMessage="No products found. Add your first product." />

      <Dialog open={dialogOpen} onOpenChange={(v) => !v && dialogClose()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>{isEdit ? "Edit Product" : "New Product"}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5"><Label>Name *</Label><Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required /></div>
              <div className="space-y-1.5"><Label>SKU *</Label><Input value={form.sku} onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))} required /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5"><Label>Barcode</Label><Input value={form.barcode} onChange={(e) => setForm((f) => ({ ...f, barcode: e.target.value }))} /></div>
              <div className="space-y-1.5"><Label>Category</Label><Input value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} /></div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1.5"><Label>Base Price</Label><Input type="number" value={form.base_price} onChange={(e) => setForm((f) => ({ ...f, base_price: parseFloat(e.target.value) || 0 }))} /></div>
              <div className="space-y-1.5"><Label>Cost Price</Label><Input type="number" value={form.cost_price} onChange={(e) => setForm((f) => ({ ...f, cost_price: parseFloat(e.target.value) || 0 }))} /></div>
              <div className="space-y-1.5"><Label>Reorder Level</Label><Input type="number" value={form.reorder_level} onChange={(e) => setForm((f) => ({ ...f, reorder_level: parseInt(e.target.value) || 0 }))} /></div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={dialogClose}>Cancel</Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700" disabled={isPending}>{isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{isEdit ? "Save" : "Create"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
