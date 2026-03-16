"use client";

import { useQuery } from "@tanstack/react-query";
import { salesApi, productsApi, branchesApi, onboardingApi, insightsApi } from "@/lib/api/endpoints";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, DollarSign, Store, Package } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { format, subDays } from "date-fns";
import Link from "next/link";

function fmt(n: number) { return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", minimumFractionDigits: 0 }).format(n); }

export default function OverviewPage() {
  const today = format(new Date(), "yyyy-MM-dd");
  const from14 = format(subDays(new Date(), 14), "yyyy-MM-dd");

  const todaySales = useQuery({ queryKey: ["today-sales"], queryFn: () => salesApi.dailySummary(today, today).then((r) => r.data.data[0] ?? { total_sales: 0, total_revenue: 0 }) });
  const branches = useQuery({ queryKey: ["branches-count"], queryFn: () => branchesApi.list({ per_page: 1 }).then((r) => r.data.pagination.total_count) });
  const products = useQuery({ queryKey: ["products-count"], queryFn: () => productsApi.list({ per_page: 1 }).then((r) => r.data.pagination.total_count) });
  const chart = useQuery({ queryKey: ["chart", from14], queryFn: () => salesApi.dailySummary(from14, today).then((r) => r.data.data.slice().reverse().map((d) => ({ date: d.date.slice(5), revenue: d.total_revenue }))) });
  const onboarding = useQuery({ queryKey: ["onboarding"], queryFn: () => onboardingApi.getSummary().then((r) => r.data.data) });

  const ob = onboarding.data;
  const showOnboarding = ob && ob.state && ob.state.status !== "completed";

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold">Dashboard</h1><p className="text-gray-500 text-sm">Operations overview</p></div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Today's Revenue" value={todaySales.data ? fmt(todaySales.data.total_revenue) : "-"} icon={<DollarSign className="h-4 w-4" />} isLoading={todaySales.isLoading} />
        <StatCard title="Today's Transactions" value={todaySales.data?.total_sales ?? "-"} icon={<ShoppingCart className="h-4 w-4" />} isLoading={todaySales.isLoading} />
        <StatCard title="Active Branches" value={branches.data ?? "-"} icon={<Store className="h-4 w-4" />} isLoading={branches.isLoading} />
        <StatCard title="Products" value={products.data ?? "-"} icon={<Package className="h-4 w-4" />} isLoading={products.isLoading} />
      </div>

      {showOnboarding && (
        <Link href="/app/onboarding">
          <Card className="border-emerald-200 bg-emerald-50 cursor-pointer hover:bg-emerald-100 transition-colors">
            <CardContent className="flex items-center justify-between py-4">
              <div><p className="font-medium text-emerald-900">Setup your store</p><p className="text-sm text-emerald-700">{ob.state!.progress_percent}% complete</p></div>
              <Badge className="bg-emerald-600">{ob.state!.status.replace("_", " ")}</Badge>
            </CardContent>
          </Card>
        </Link>
      )}

      <LowStockWidget />

      <Card>
        <CardHeader><CardTitle className="text-base">Revenue (last 14 days)</CardTitle></CardHeader>
        <CardContent>
          {chart.isLoading ? <div className="h-64 flex items-center justify-center text-gray-400">Loading...</div> :
          (chart.data?.length ?? 0) === 0 ? <div className="h-64 flex items-center justify-center text-gray-400">No sales data yet</div> :
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chart.data}><CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" /><XAxis dataKey="date" fontSize={12} /><YAxis fontSize={12} /><Tooltip formatter={(v) => fmt(Number(v))} /><Bar dataKey="revenue" fill="#059669" radius={[4, 4, 0, 0]} /></BarChart>
          </ResponsiveContainer>}
        </CardContent>
      </Card>
    </div>
  );
}

function LowStockWidget() {
  const { data } = useQuery({
    queryKey: ["low-stock-widget"],
    queryFn: () => insightsApi.lowStock({ per_page: 5 }).then((r) => r.data),
  });

  const items = data?.data ?? [];
  if (items.length === 0) return null;

  return (
    <Card>
      <CardHeader className="pb-2"><CardTitle className="text-base text-red-600">Low Stock Items</CardTitle></CardHeader>
      <CardContent>
        <div className="space-y-2">
          {items.map((item, i) => (
            <div key={i} className="flex items-center justify-between text-sm">
              <div>
                <span className="font-medium">{item.product_name}</span>
                <span className="text-gray-400 ml-2 text-xs">{item.branch_name}</span>
              </div>
              <div className="text-right">
                <span className="font-bold text-red-600">{item.quantity_on_hand}</span>
                <span className="text-gray-400 text-xs"> / {item.reorder_level}</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
