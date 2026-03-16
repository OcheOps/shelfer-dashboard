"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/lib/api/endpoints";
import { DataTable, type Column } from "@/components/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { format } from "date-fns";
import { Loader2 } from "lucide-react";
import type { PaymentRequest } from "@/types/models";

function fmt(n: number) { return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", minimumFractionDigits: 0 }).format(n); }
const statusColor: Record<string, string> = { pending: "bg-yellow-100 text-yellow-700", paid: "bg-green-100 text-green-700", rejected: "bg-red-100 text-red-700" };

export default function AdminBillingPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [action, setAction] = useState<{ type: "pay" | "reject"; req: PaymentRequest } | null>(null);
  const [ref, setRef] = useState("");
  const [notes, setNotes] = useState("");
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({ queryKey: ["admin-billing", page, statusFilter], queryFn: () => adminApi.listBillingRequests({ page, per_page: 20, status: statusFilter || undefined }).then((r) => r.data) });

  const markPaid = useMutation({ mutationFn: () => adminApi.markPaid(action!.req.id, { payment_reference: ref, review_notes: notes }), onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-billing"] }); toast.success("Marked as paid"); setAction(null); } });
  const reject = useMutation({ mutationFn: () => adminApi.reject(action!.req.id, { review_notes: notes }), onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-billing"] }); toast.success("Request rejected"); setAction(null); } });

  const columns: Column<PaymentRequest>[] = [
    { header: "Tenant", cell: (r) => <span className="text-sm">{r.tenant_id.slice(0, 8)}...</span> },
    { header: "Type", cell: (r) => <span className="text-sm capitalize">{r.request_type.replace("_", " ")}</span> },
    { header: "Tier", cell: (r) => <Badge variant="outline" className="capitalize">{r.requested_tier.replace("_", " ")}</Badge> },
    { header: "Amount", cell: (r) => <span className="font-medium">{fmt(r.amount)}</span> },
    { header: "Status", cell: (r) => <Badge className={statusColor[r.status] ?? ""}>{r.status}</Badge> },
    { header: "Date", cell: (r) => <span className="text-sm text-gray-500">{format(new Date(r.created_at), "MMM d")}</span> },
    { header: "", cell: (r) => r.status === "pending" ? (
      <div className="flex gap-1">
        <Button size="sm" variant="outline" className="text-green-600" onClick={() => { setAction({ type: "pay", req: r }); setRef(""); setNotes(""); }}>Pay</Button>
        <Button size="sm" variant="ghost" className="text-red-600" onClick={() => { setAction({ type: "reject", req: r }); setNotes(""); }}>Reject</Button>
      </div>
    ) : null, className: "w-32" },
  ];

  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-bold">Billing</h1><p className="text-sm text-gray-500">Payment requests</p></div>
      <div className="flex gap-2">
        {["", "pending", "paid", "rejected"].map((f) => <Button key={f} variant={statusFilter === f ? "default" : "outline"} size="sm" onClick={() => { setStatusFilter(f); setPage(1); }}>{f || "All"}</Button>)}
      </div>
      <DataTable columns={columns} data={data?.data ?? []} isLoading={isLoading}
        pagination={data?.pagination ? { page: data.pagination.page, totalPages: data.pagination.total_pages, onPageChange: setPage } : undefined} emptyMessage="No payment requests." />
      <Dialog open={!!action} onOpenChange={(v) => !v && setAction(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>{action?.type === "pay" ? "Mark as Paid" : "Reject Request"}</DialogTitle></DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); action?.type === "pay" ? markPaid.mutate() : reject.mutate(); }} className="space-y-4">
            {action?.type === "pay" && <div className="space-y-1.5"><Label>Payment Reference</Label><Input value={ref} onChange={(e) => setRef(e.target.value)} /></div>}
            <div className="space-y-1.5"><Label>Notes</Label><Input value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setAction(null)}>Cancel</Button>
              <Button type="submit" variant={action?.type === "pay" ? "default" : "destructive"} disabled={markPaid.isPending || reject.isPending}>
                {(markPaid.isPending || reject.isPending) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{action?.type === "pay" ? "Confirm Payment" : "Reject"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
