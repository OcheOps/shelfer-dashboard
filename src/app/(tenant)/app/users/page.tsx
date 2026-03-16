"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { usersApi } from "@/lib/api/endpoints";
import { getApiError } from "@/lib/api/client";
import { DataTable, type Column } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Loader2 } from "lucide-react";
import type { User } from "@/types/models";

const roleBadge: Record<string, string> = { owner: "bg-purple-100 text-purple-700", branch_manager: "bg-blue-100 text-blue-700", cashier: "bg-gray-100 text-gray-700" };

export default function UsersPage() {
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "cashier" });
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({ queryKey: ["users", page], queryFn: () => usersApi.list({ page, per_page: 20 }).then((r) => r.data) });
  const create = useMutation({
    mutationFn: () => usersApi.create(form),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["users"] }); toast.success("User created"); setOpen(false); setForm({ name: "", email: "", password: "", role: "cashier" }); },
    onError: (e) => toast.error(getApiError(e).message),
  });
  const deactivate = useMutation({ mutationFn: (id: string) => usersApi.deactivate(id), onSuccess: () => { qc.invalidateQueries({ queryKey: ["users"] }); toast.success("User deactivated"); } });

  const columns: Column<User>[] = [
    { header: "User", cell: (r) => <div><div className="font-medium">{r.name}</div><div className="text-xs text-gray-500">{r.email}</div></div> },
    { header: "Role", cell: (r) => <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${roleBadge[r.role] ?? ""}`}>{r.role.replace("_", " ")}</span> },
    { header: "Status", cell: (r) => <Badge variant={r.is_active ? "default" : "secondary"}>{r.is_active ? "Active" : "Inactive"}</Badge> },
    { header: "", cell: (r) => r.is_active ? <Button variant="ghost" size="sm" className="text-red-600 text-xs" onClick={() => deactivate.mutate(r.id)}>Deactivate</Button> : null, className: "w-24" },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Users</h1><p className="text-sm text-gray-500">Manage team members</p></div>
        <Button onClick={() => setOpen(true)} className="bg-emerald-600 hover:bg-emerald-700"><Plus className="mr-2 h-4 w-4" /> Add User</Button>
      </div>
      <DataTable columns={columns} data={data?.data ?? []} isLoading={isLoading}
        pagination={data?.pagination ? { page: data.pagination.page, totalPages: data.pagination.total_pages, onPageChange: setPage } : undefined} emptyMessage="No users found." />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>New User</DialogTitle></DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); create.mutate(); }} className="space-y-4">
            <div className="space-y-1.5"><Label>Name *</Label><Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required /></div>
            <div className="space-y-1.5"><Label>Email *</Label><Input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} required /></div>
            <div className="space-y-1.5"><Label>Password *</Label><Input type="password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} required minLength={8} /></div>
            <div className="space-y-1.5"><Label>Role</Label>
              <Select value={form.role} onValueChange={(v) => v && setForm((f) => ({ ...f, role: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="owner">Owner</SelectItem><SelectItem value="branch_manager">Branch Manager</SelectItem><SelectItem value="cashier">Cashier</SelectItem></SelectContent>
              </Select>
            </div>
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
