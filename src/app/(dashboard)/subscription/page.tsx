"use client";

import { useQuery } from "@tanstack/react-query";
import { subscriptionApi } from "@/lib/api/endpoints";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { CheckCircle, XCircle, AlertTriangle } from "lucide-react";

export default function SubscriptionPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["subscription"],
    queryFn: async () => {
      const res = await subscriptionApi.get();
      return res.data.data;
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full max-w-lg" />
      </div>
    );
  }

  if (!data) return null;

  const isActive = data.status === "active";
  const tierLabel = data.tier === "multi_branch" ? "Multi-Branch" : "Single Branch";
  const features = data.features ?? {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Subscription</h1>
        <p className="text-sm text-gray-500">Your plan details</p>
      </div>

      {!isActive && (
        <div className="rounded-md border border-red-200 bg-red-50 p-4 flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-red-600" />
          <div>
            <p className="font-medium text-red-800">Subscription {data.status}</p>
            <p className="text-sm text-red-600">Some features may be restricted.</p>
          </div>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Plan Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Tier</span>
              <Badge className="bg-emerald-100 text-emerald-700">{tierLabel}</Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Status</span>
              <Badge variant={isActive ? "default" : "destructive"} className="capitalize">{data.status}</Badge>
            </div>
            {data.expires_at && (
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Expires</span>
                <span className="text-sm">{format(new Date(data.expires_at), "MMM d, yyyy")}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Max Branches</span>
              <span className="text-sm font-medium">{data.max_branches}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Max Users</span>
              <span className="text-sm font-medium">{data.max_users}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Features</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {Object.entries(features).map(([key, enabled]) => (
              <div key={key} className="flex items-center gap-2">
                {enabled ? (
                  <CheckCircle className="h-4 w-4 text-emerald-500" />
                ) : (
                  <XCircle className="h-4 w-4 text-gray-300" />
                )}
                <span className="text-sm capitalize">{key.replace(/_/g, " ")}</span>
              </div>
            ))}
            {Object.keys(features).length === 0 && (
              <p className="text-sm text-gray-400">No feature flags configured.</p>
            )}
          </CardContent>
        </Card>
      </div>

      {data.tier === "single" && (
        <Card className="border-emerald-200 bg-emerald-50">
          <CardContent className="flex items-center justify-between py-4">
            <div>
              <p className="font-medium text-emerald-900">Need more branches?</p>
              <p className="text-sm text-emerald-700">Upgrade to Multi-Branch for expanded operations.</p>
            </div>
            <Button className="bg-emerald-600 hover:bg-emerald-700">Upgrade Plan</Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
