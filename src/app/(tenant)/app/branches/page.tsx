"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { branchesApi } from "@/lib/api/endpoints";
import { getApiError } from "@/lib/api/client";
import { ERROR_MESSAGES } from "@/types/api";
import { DataTable, type Column } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Loader2 } from "lucide-react";
import type { Branch } from "@/types/models";

export default function BranchesPage() {
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [address, setAddress] = useState("");
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["branches", page],
    queryFn: () => branchesApi.list({ page, per_page: 20 }).then((r) => r.data),
  });

  const create = useMutation({
    mutationFn: () => branchesApi.create({ name, code, address }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["branches"] }); toast.success("Branch created"); setOpen(false); setName(""); setCode(""); setAddress(""); },
    onError: (e) => { const err = getApiError(e); toast.error(ERROR_MESSAGES[err.code] ?? err.message); },
  });

  const deactivate = useMutation({
    mutationFn: (id: string) => branchesApi.deactivate(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["branches"] }); toast.success("Branch deactivated"); },
  });

  const columns: Column<Branch>[] = [
    { header: "Name", cell: (r) => <span className="font-medium">{r.name}</span> },
    { header: "Code", cell: (r) => <span className="font-mono text-sm">{r.code}</span> },
    { header: "Address", cell: (r) => <span className="text-sm text-gray-500">{r.address}</span> },
    { header: "Status", cell: (r) => <Badge variant={r.is_active ? "default" : "secondary"}>{r.is_active ? "Active" : "Inactive"}</Badge> },
    { header: "", cell: (r) => r.is_active ? <Button variant="ghost" size="sm" className="text-red-600 text-xs" onClick={() => deactivate.mutate(r.id)}>Deactivate</Button> : null, className: "w-24" },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Branches</h1><p className="text-sm text-gray-500">Manage store locations</p></div>
        <Button onClick={() => setOpen(true)} className="bg-emerald-600 hover:bg-emerald-700"><Plus className="mr-2 h-4 w-4" /> Add Branch</Button>
      </div>
      <DataTable columns={columns} data={data?.data ?? []} isLoading={isLoading}
        pagination={data?.pagination ? { page: data.pagination.page, totalPages: data.pagination.total_pages, onPageChange: setPage } : undefined}
        emptyMessage="No branches yet." />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>New Branch</DialogTitle></DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); create.mutate(); }} className="space-y-4">
            <div className="space-y-1.5"><Label>Name *</Label><Input value={name} onChange={(e) => setName(e.target.value)} required /></div>
            <div className="space-y-1.5"><Label>Code *</Label><Input value={code} onChange={(e) => setCode(e.target.value)} required placeholder="e.g. HQ01" /></div>
            <div className="space-y-1.5"><Label>Address</Label><Input value={address} onChange={(e) => setAddress(e.target.value)} /></div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700" disabled={create.isPending}>{create.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Create</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
