"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { adminApi } from "@/lib/api/endpoints";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { Building2, Users, Package, Monitor, AlertTriangle, CreditCard } from "lucide-react";

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return <div className="flex items-center gap-3 py-2"><div className="text-gray-400">{icon}</div><div><p className="text-xs text-gray-500">{label}</p><p className="font-medium">{value}</p></div></div>;
}

export default function TenantDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = useQuery({ queryKey: ["admin-tenant", id], queryFn: () => adminApi.getTenantDetail(id).then((r) => r.data.data) });

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-64 w-full" /></div>;
  if (!data) return <p className="text-gray-400">Tenant not found.</p>;

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold">{data.name}</h1><p className="text-sm text-gray-500">Created {format(new Date(data.created_at), "MMM d, yyyy")}</p></div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Subscription</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between"><span className="text-sm text-gray-500">Tier</span><Badge variant="outline" className="capitalize">{data.subscription_tier.replace("_", " ")}</Badge></div>
            <div className="flex justify-between"><span className="text-sm text-gray-500">Status</span><Badge variant={data.subscription_status === "active" ? "default" : "destructive"} className="capitalize">{data.subscription_status}</Badge></div>
            {data.expires_at && <div className="flex justify-between"><span className="text-sm text-gray-500">Expires</span><span className="text-sm">{format(new Date(data.expires_at), "MMM d, yyyy")}</span></div>}
            <div className="flex justify-between"><span className="text-sm text-gray-500">Limits</span><span className="text-sm">{data.max_branches} branches / {data.max_users} users</span></div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Counts</CardTitle></CardHeader>
          <CardContent>
            <Stat icon={<Building2 className="h-4 w-4" />} label="Branches" value={data.branch_count} />
            <Stat icon={<Users className="h-4 w-4" />} label="Users" value={data.user_count} />
            <Stat icon={<Package className="h-4 w-4" />} label="Products" value={data.product_count} />
            <Stat icon={<Monitor className="h-4 w-4" />} label="Devices" value={`${data.device_count} (${data.stale_device_count} stale)`} />
            <Stat icon={<AlertTriangle className="h-4 w-4" />} label="Failed Syncs" value={data.failed_sync_count} />
            <Stat icon={<CreditCard className="h-4 w-4" />} label="Pending Payments" value={data.pending_payments} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
