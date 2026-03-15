"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { inventoryApi, branchesApi } from "@/lib/api/endpoints";
import { getApiError } from "@/lib/api/client";
import { DataTable, type Column } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Loader2, AlertTriangle } from "lucide-react";
import type { BranchInventory } from "@/types/models";

export default function InventoryPage() {
  const [page, setPage] = useState(1);
  const [branchId, setBranchId] = useState("");
  const [adjusting, setAdjusting] = useState<BranchInventory | null>(null);
  const [delta, setDelta] = useState("");
  const [notes, setNotes] = useState("");
  const qc = useQueryClient();

  const { data: branchData } = useQuery({
    queryKey: ["branches-list"],
    queryFn: async () => {
      const res = await branchesApi.list({ per_page: 50 });
      return res.data.data;
    },
  });

  const branches = branchData ?? [];

  // Auto-select first branch
  const activeBranchId = branchId || branches[0]?.id || "";

  const { data, isLoading } = useQuery({
    queryKey: ["inventory", activeBranchId, page],
    queryFn: async () => {
      const res = await inventoryApi.list(activeBranchId, { page, per_page: 20 });
      return res.data;
    },
    enabled: !!activeBranchId,
  });

  const adjustMutation = useMutation({
    mutationFn: () =>
      inventoryApi.adjust({
        branch_id: activeBranchId,
        product_id: adjusting!.product_id,
        delta: parseInt(delta),
        notes,
      }),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ["inventory"] });
      toast.success(`Stock updated to ${res.data.data.quantity_on_hand}`);
      setAdjusting(null);
      setDelta("");
      setNotes("");
    },
    onError: (err) => {
      const { message } = getApiError(err);
      toast.error(message);
    },
  });

  const columns: Column<BranchInventory>[] = [
    {
      header: "Product ID",
      cell: (row) => <span className="font-mono text-xs">{row.product_id.slice(0, 8)}...</span>,
    },
    {
      header: "Quantity",
      cell: (row) => (
        <div className="flex items-center gap-2">
          <span className="font-medium">{row.quantity_on_hand}</span>
          {row.quantity_on_hand < 10 && (
            <Badge variant="destructive" className="text-xs gap-1">
              <AlertTriangle className="h-3 w-3" /> Low
            </Badge>
          )}
        </div>
      ),
    },
    {
      header: "",
      cell: (row) => (
        <Button variant="outline" size="sm" onClick={() => setAdjusting(row)}>
          Adjust
        </Button>
      ),
      className: "w-20",
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Inventory</h1>
        <p className="text-sm text-gray-500">Branch stock levels</p>
      </div>

      <div className="max-w-xs">
        <Select value={activeBranchId} onValueChange={(v) => { if (v) setBranchId(v); setPage(1); }}>
          <SelectTrigger><SelectValue placeholder="Select branch" /></SelectTrigger>
          <SelectContent>
            {branches.map((b) => (
              <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {activeBranchId ? (
        <DataTable
          columns={columns}
          data={(data?.data ?? [])}
          isLoading={isLoading}
          pagination={data?.pagination ? { page: data.pagination.page, totalPages: data.pagination.total_pages, onPageChange: setPage } : undefined}
          emptyMessage="No inventory data for this branch."
        />
      ) : (
        <p className="text-gray-400 text-sm py-8 text-center">Select a branch to view inventory.</p>
      )}

      <Dialog open={!!adjusting} onOpenChange={(v) => !v && setAdjusting(null)}>
        <DialogContent className="sm:max-w-xs">
          <DialogHeader><DialogTitle>Adjust Stock</DialogTitle></DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); adjustMutation.mutate(); }} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Delta (positive to add, negative to deduct) *</Label>
              <Input type="number" value={delta} onChange={(e) => setDelta(e.target.value)} required placeholder="e.g. -5 or 20" />
            </div>
            <div className="space-y-1.5">
              <Label>Notes</Label>
              <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Reason for adjustment" />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setAdjusting(null)}>Cancel</Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700" disabled={adjustMutation.isPending || !delta || delta === "0"}>
                {adjustMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Apply
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
