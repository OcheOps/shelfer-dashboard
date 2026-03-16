"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { billingApi, subscriptionApi } from "@/lib/api/endpoints";
import { getApiError } from "@/lib/api/client";
import { ERROR_MESSAGES } from "@/types/api";
import { DataTable, type Column } from "@/components/tables/data-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Loader2, CreditCard } from "lucide-react";
import { format } from "date-fns";
import type { PaymentRequest } from "@/types/models";

function fmt(n: number) { return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", minimumFractionDigits: 0 }).format(n); }
const statusColor: Record<string, string> = { pending: "bg-yellow-100 text-yellow-700", paid: "bg-green-100 text-green-700", rejected: "bg-red-100 text-red-700", cancelled: "bg-gray-100 text-gray-700" };

export default function BillingPage() {
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ tier: "single", type: "renewal", method: "bank_transfer", ref: "", notes: "" });
  const qc = useQueryClient();

  const sub = useQuery({ queryKey: ["subscription"], queryFn: () => subscriptionApi.get().then((r) => r.data.data) });
  const { data: requests, isLoading } = useQuery({ queryKey: ["billing", page], queryFn: () => billingApi.listRequests({ page, per_page: 10 }).then((r) => r.data) });

  const create = useMutation({
    mutationFn: () => billingApi.createRequest({ requested_tier: form.tier, request_type: form.type, payment_method: form.method, payment_reference: form.ref, notes: form.notes }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["billing"] }); toast.success("Payment request submitted"); setOpen(false); },
    onError: (e) => { const err = getApiError(e); toast.error(ERROR_MESSAGES[err.code] ?? err.message); },
  });

  const columns: Column<PaymentRequest>[] = [
    { header: "Type", cell: (r) => <span className="text-sm capitalize">{r.request_type.replace("_", " ")}</span> },
    { header: "Tier", cell: (r) => <Badge variant="outline" className="capitalize">{r.requested_tier.replace("_", " ")}</Badge> },
    { header: "Amount", cell: (r) => <span className="font-medium">{fmt(r.amount)}</span> },
    { header: "Status", cell: (r) => <Badge className={statusColor[r.status] ?? ""}>{r.status}</Badge> },
    { header: "Date", cell: (r) => <span className="text-sm text-gray-500">{format(new Date(r.created_at), "MMM d, yyyy")}</span> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Billing</h1><p className="text-sm text-gray-500">Payment requests & subscription</p></div>
        <Button onClick={() => setOpen(true)} className="bg-emerald-600 hover:bg-emerald-700"><CreditCard className="mr-2 h-4 w-4" />Request Payment</Button>
      </div>

      {sub.data && (
        <Card>
          <CardContent className="flex items-center justify-between py-4">
            <div><p className="text-sm text-gray-500">Current Plan</p><p className="font-medium capitalize">{sub.data.tier.replace("_", " ")}</p></div>
            <Badge variant={sub.data.status === "active" ? "default" : "destructive"} className="capitalize">{sub.data.status}</Badge>
          </CardContent>
        </Card>
      )}

      <DataTable columns={columns} data={requests?.data ?? []} isLoading={isLoading}
        pagination={requests?.pagination ? { page: requests.pagination.page, totalPages: requests.pagination.total_pages, onPageChange: setPage } : undefined}
        emptyMessage="No payment requests yet." />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Request Payment</DialogTitle></DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); create.mutate(); }} className="space-y-4">
            <div className="space-y-1.5"><Label>Plan</Label>
              <Select value={form.tier} onValueChange={(v) => v && setForm((f) => ({ ...f, tier: v }))}><SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="single">Single Branch - ₦15,000</SelectItem><SelectItem value="multi_branch">Multi Branch - ₦50,000</SelectItem></SelectContent></Select></div>
            <div className="space-y-1.5"><Label>Type</Label>
              <Select value={form.type} onValueChange={(v) => v && setForm((f) => ({ ...f, type: v }))}><SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="new_subscription">New Subscription</SelectItem><SelectItem value="renewal">Renewal</SelectItem><SelectItem value="upgrade">Upgrade</SelectItem></SelectContent></Select></div>
            <div className="space-y-1.5"><Label>Payment Method</Label>
              <Select value={form.method} onValueChange={(v) => v && setForm((f) => ({ ...f, method: v }))}><SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="bank_transfer">Bank Transfer</SelectItem><SelectItem value="manual">Manual</SelectItem></SelectContent></Select></div>
            <div className="space-y-1.5"><Label>Reference</Label><Input value={form.ref} onChange={(e) => setForm((f) => ({ ...f, ref: e.target.value }))} placeholder="Optional" /></div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700" disabled={create.isPending}>{create.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Submit</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
