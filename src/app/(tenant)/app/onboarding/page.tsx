"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { onboardingApi } from "@/lib/api/endpoints";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle, Circle, ArrowRight, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

const stepLinks: Record<string, { label: string; href: string; desc: string }> = {
  add_branch: { label: "Add your first branch", href: "/app/branches", desc: "Set up at least one store location" },
  add_products: { label: "Add products", href: "/app/imports", desc: "Import or manually add your product catalog" },
  opening_stock: { label: "Set opening stock", href: "/app/inventory", desc: "Enter your current stock levels" },
  add_cashier: { label: "Add a cashier", href: "/app/users", desc: "Create a cashier user for your POS" },
  enable_whatsapp: { label: "Enable WhatsApp", href: "/app/whatsapp", desc: "Get daily sales summaries via WhatsApp" },
  register_device: { label: "Register a device", href: "/app/devices", desc: "Connect your desktop POS device" },
};

export default function OnboardingPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["onboarding"], queryFn: () => onboardingApi.getSummary().then((r) => r.data.data) });
  const recalc = useMutation({ mutationFn: () => onboardingApi.recalculate(), onSuccess: () => { qc.invalidateQueries({ queryKey: ["onboarding"] }); toast.success("Progress updated"); } });

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-4 w-full max-w-md" /><Skeleton className="h-64 w-full" /></div>;
  if (!data) return null;

  const progress = data.state?.progress_percent ?? 0;
  const status = data.state?.status ?? "not_started";

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Store Setup</h1><p className="text-sm text-gray-500">Complete these steps to get your store ready</p></div>
        <Button variant="outline" size="sm" onClick={() => recalc.mutate()} disabled={recalc.isPending}><RefreshCw className={`mr-2 h-4 w-4 ${recalc.isPending ? "animate-spin" : ""}`} />Refresh</Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium">{progress}% complete</span>
            <Badge variant={status === "completed" ? "default" : "secondary"} className="capitalize">{status.replace("_", " ")}</Badge>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5"><div className="bg-emerald-600 h-2.5 rounded-full transition-all" style={{ width: `${progress}%` }} /></div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {(data.checklist ?? []).map((item) => {
          const info = stepLinks[item.item_key] ?? { label: item.item_key.replace(/_/g, " "), href: "#", desc: "" };
          const done = item.status === "completed";
          return (
            <Card key={item.item_key} className={done ? "border-emerald-200 bg-emerald-50/50" : ""}>
              <CardContent className="flex items-center justify-between py-4">
                <div className="flex items-center gap-3">
                  {done ? <CheckCircle className="h-5 w-5 text-emerald-500" /> : <Circle className="h-5 w-5 text-gray-300" />}
                  <div>
                    <p className={`font-medium text-sm ${done ? "text-emerald-800" : ""}`}>{info.label}</p>
                    <p className="text-xs text-gray-500">{info.desc}</p>
                  </div>
                </div>
                {!done && <Link href={info.href}><Button variant="ghost" size="sm"><ArrowRight className="h-4 w-4" /></Button></Link>}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {data.readiness.is_ready_for_desktop && (
        <Card className="border-emerald-500 bg-emerald-50">
          <CardContent className="py-4 text-center">
            <p className="font-medium text-emerald-900">Your store is ready for desktop POS!</p>
            <p className="text-sm text-emerald-700">You can now connect your desktop application and start selling.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
