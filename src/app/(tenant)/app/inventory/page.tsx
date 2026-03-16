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
  const [adj, setAdj] = useState<BranchInventory | null>(null);
  const [delta, setDelta] = useState("");
  const [notes, setNotes] = useState("");
  const qc = useQueryClient();

  const { data: branchData } = useQuery({ queryKey: ["branches-list"], queryFn: () => branchesApi.list({ per_page: 50 }).then((r) => r.data.data) });
  const branches = branchData ?? [];
  const activeBranch = branchId || branches[0]?.id || "";

  const { data, isLoading } = useQuery({ queryKey: ["inventory", activeBranch, page], queryFn: () => inventoryApi.list(activeBranch, { page, per_page: 20 }).then((r) => r.data), enabled: !!activeBranch });

  const adjust = useMutation({
    mutationFn: () => inventoryApi.adjust({ branch_id: activeBranch, product_id: adj!.product_id, delta: parseInt(delta), notes }),
    onSuccess: (r) => { qc.invalidateQueries({ queryKey: ["inventory"] }); toast.success(`Stock updated to ${r.data.data.quantity_on_hand}`); setAdj(null); setDelta(""); setNotes(""); },
    onError: (e) => toast.error(getApiError(e).message),
  });

  const columns: Column<BranchInventory>[] = [
    { header: "Product ID", cell: (r) => <span className="font-mono text-xs">{r.product_id.slice(0, 8)}...</span> },
    { header: "Quantity", cell: (r) => <div className="flex items-center gap-2"><span className="font-medium">{r.quantity_on_hand}</span>{r.quantity_on_hand < 10 && <Badge variant="destructive" className="text-xs gap-1"><AlertTriangle className="h-3 w-3" />Low</Badge>}</div> },
    { header: "", cell: (r) => <Button variant="outline" size="sm" onClick={() => setAdj(r)}>Adjust</Button>, className: "w-20" },
  ];

  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-bold">Inventory</h1><p className="text-sm text-gray-500">Branch stock levels</p></div>
      <div className="max-w-xs">
        <Select value={activeBranch} onValueChange={(v) => { if (v) setBranchId(v); setPage(1); }}>
          <SelectTrigger><SelectValue placeholder="Select branch" /></SelectTrigger>
          <SelectContent>{branches.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      {activeBranch ? (
        <DataTable columns={columns} data={data?.data ?? []} isLoading={isLoading}
          pagination={data?.pagination ? { page: data.pagination.page, totalPages: data.pagination.total_pages, onPageChange: setPage } : undefined}
          emptyMessage="No inventory data." />
      ) : <p className="text-gray-400 text-sm py-8 text-center">Select a branch.</p>}
      <Dialog open={!!adj} onOpenChange={(v) => !v && setAdj(null)}>
        <DialogContent className="sm:max-w-xs">
          <DialogHeader><DialogTitle>Adjust Stock</DialogTitle></DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); adjust.mutate(); }} className="space-y-4">
            <div className="space-y-1.5"><Label>Delta *</Label><Input type="number" value={delta} onChange={(e) => setDelta(e.target.value)} required placeholder="-5 or 20" /></div>
            <div className="space-y-1.5"><Label>Notes</Label><Input value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setAdj(null)}>Cancel</Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700" disabled={adjust.isPending || !delta || delta === "0"}>{adjust.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Apply</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
