"use client";

import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/lib/api/endpoints";
import { StatCard } from "@/components/dashboard/stat-card";
import { Building2, CreditCard, Monitor, AlertTriangle, Users, Store, Upload, Wifi } from "lucide-react";

export default function AdminOverviewPage() {
  const { data, isLoading } = useQuery({ queryKey: ["admin-overview"], queryFn: () => adminApi.overview().then((r) => r.data.data) });

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold">Platform Overview</h1><p className="text-sm text-gray-500">System-wide metrics</p></div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Tenants" value={data?.total_tenants ?? "-"} icon={<Building2 className="h-4 w-4" />} isLoading={isLoading} />
        <StatCard title="Active Subscriptions" value={data?.active_subscriptions ?? "-"} icon={<CreditCard className="h-4 w-4" />} isLoading={isLoading} />
        <StatCard title="Inactive Subscriptions" value={data?.inactive_subscriptions ?? "-"} icon={<CreditCard className="h-4 w-4" />} isLoading={isLoading} />
        <StatCard title="Pending Payments" value={data?.pending_payments ?? "-"} icon={<CreditCard className="h-4 w-4" />} isLoading={isLoading} />
        <StatCard title="Total Devices" value={data?.total_devices ?? "-"} icon={<Monitor className="h-4 w-4" />} isLoading={isLoading} />
        <StatCard title="Stale Devices" value={data?.stale_devices ?? "-"} icon={<Wifi className="h-4 w-4" />} isLoading={isLoading} />
        <StatCard title="Failed Syncs" value={data?.failed_sync_events ?? "-"} icon={<AlertTriangle className="h-4 w-4" />} isLoading={isLoading} />
        <StatCard title="Recent Imports" value={data?.recent_imports ?? "-"} icon={<Upload className="h-4 w-4" />} isLoading={isLoading} />
      </div>
    </div>
  );
}
