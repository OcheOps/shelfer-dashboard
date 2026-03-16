"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "@/lib/auth/store";
import { authApi } from "@/lib/api/endpoints";
import { getApiError } from "@/lib/api/client";
import { ERROR_MESSAGES } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Store, Loader2 } from "lucide-react";
import Link from "next/link";

export default function LoginPage() {
  return <Suspense><LoginForm /></Suspense>;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setTokens = useAuthStore((s) => s.setTokens);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const registered = searchParams.get("registered") === "true";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await authApi.login(email, password);
      const { access_token, refresh_token } = res.data.data;
      setTokens(access_token, refresh_token);

      // Role-based redirect
      const payload = JSON.parse(atob(access_token.split(".")[1]));
      const role = payload.role as string;

      if (role === "super_admin") {
        router.push("/admin/overview");
      } else if (role === "cashier") {
        setError("Cashiers do not have dashboard access. Please use the desktop POS app.");
        setLoading(false);
        return;
      } else {
        router.push("/app/overview");
      }
    } catch (err) {
      const apiErr = getApiError(err);
      setError(ERROR_MESSAGES[apiErr.code] ?? apiErr.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50">
            <Store className="h-6 w-6 text-emerald-600" />
          </div>
          <CardTitle className="text-xl">Shelfer OS</CardTitle>
          <p className="text-sm text-gray-500">Sign in to your dashboard</p>
        </CardHeader>
        <CardContent>
          {registered && (
            <div className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-700 mb-4">
              Account created successfully! Please sign in.
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="owner@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" placeholder="Enter password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            {error && <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</div>}
            <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Sign in
            </Button>
          </form>
          <div className="mt-4 text-center space-y-2">
            <p className="text-sm text-gray-500">Don&apos;t have an account? <Link href="/signup" className="text-emerald-600 hover:underline">Sign up</Link></p>
            <p className="text-xs text-gray-400">Demo: owner@single-demo.com / demo1234</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
