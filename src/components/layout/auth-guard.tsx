"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/auth/store";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { accessToken, user } = useAuthStore();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    // Zustand persist hydrates async; wait one tick
    const timeout = setTimeout(() => {
      const state = useAuthStore.getState();
      if (!state.accessToken || !state.user) {
        router.replace("/login");
      } else {
        setChecked(true);
      }
    }, 0);
    return () => clearTimeout(timeout);
  }, [accessToken, user, router]);

  if (!checked) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-emerald-600" />
      </div>
    );
  }

  return <>{children}</>;
}
