"use client";

import { StatCard } from "@/components/dashboard/stat-card";
import { useOverviewStats, useDailySummary } from "@/lib/hooks/use-overview";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ShoppingCart,
  DollarSign,
  Store,
  Package,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
  }).format(amount);
}

export default function OverviewPage() {
  const { todaySales, branches, products } = useOverviewStats();
  const { data: dailyData, isLoading: chartLoading } = useDailySummary(14);

  const chartData = (dailyData ?? [])
    .slice()
    .reverse()
    .map((d) => ({
      date: d.date.slice(5),
      revenue: d.total_revenue,
      sales: d.total_sales,
    }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-gray-500 text-sm">Operations overview</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Today&apos;s Revenue"
          value={
            todaySales.data
              ? formatCurrency(todaySales.data.total_revenue)
              : "-"
          }
          icon={<DollarSign className="h-4 w-4" />}
          isLoading={todaySales.isLoading}
        />
        <StatCard
          title="Today&apos;s Transactions"
          value={todaySales.data?.total_sales ?? "-"}
          icon={<ShoppingCart className="h-4 w-4" />}
          isLoading={todaySales.isLoading}
        />
        <StatCard
          title="Active Branches"
          value={branches.data ?? "-"}
          icon={<Store className="h-4 w-4" />}
          isLoading={branches.isLoading}
        />
        <StatCard
          title="Products"
          value={products.data ?? "-"}
          icon={<Package className="h-4 w-4" />}
          isLoading={products.isLoading}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Revenue (last 14 days)</CardTitle>
        </CardHeader>
        <CardContent>
          {chartLoading ? (
            <div className="h-64 flex items-center justify-center text-gray-400">
              Loading chart...
            </div>
          ) : chartData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-gray-400">
              No sales data yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value))}
                />
                <Bar dataKey="revenue" fill="#059669" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
