"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/lib/auth/store";
import { cn } from "@/lib/utils";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { LayoutDashboard, Building2, CreditCard, Monitor, Upload, AlertTriangle, LogOut, Menu, Shield } from "lucide-react";

const nav = [
  { label: "Overview", href: "/admin/overview", icon: LayoutDashboard },
  { label: "Tenants", href: "/admin/tenants", icon: Building2 },
  { label: "Billing", href: "/admin/billing", icon: CreditCard },
  { label: "Devices", href: "/admin/devices", icon: Monitor },
  { label: "Imports", href: "/admin/imports", icon: Upload },
  { label: "Sync Failures", href: "/admin/sync-failures", icon: AlertTriangle },
];

function NavItems({ pathname, onClick }: { pathname: string; onClick?: () => void }) {
  return <>{nav.map((item) => (
    <Link key={item.href} href={item.href} onClick={onClick}
      className={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
        pathname.startsWith(item.href) ? "bg-zinc-800 text-white" : "text-zinc-400 hover:bg-zinc-800 hover:text-white")}>
      <item.icon className="h-4 w-4" />{item.label}
    </Link>
  ))}</>;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, accessToken, logout } = useAuthStore();
  const [ready, setReady] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const unsub = useAuthStore.persist.onFinishHydration(() => setHydrated(true));
    if (useAuthStore.persist.hasHydrated()) setHydrated(true);
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const s = useAuthStore.getState();
    if (!s.accessToken) { router.replace("/login"); return; }
    if (s.user?.role !== "super_admin") { router.replace("/app/overview"); return; }
    setReady(true);
  }, [hydrated, accessToken, user, router]);

  if (!ready) return <div className="flex h-screen items-center justify-center bg-zinc-950"><div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-700 border-t-white" /></div>;

  return (
    <div className="flex h-screen bg-zinc-50">
      <aside className="hidden md:flex md:w-60 md:flex-col bg-zinc-900">
        <div className="flex h-14 items-center border-b border-zinc-800 px-4">
          <Link href="/admin/overview" className="flex items-center gap-2 font-semibold text-lg text-white"><Shield className="h-5 w-5 text-zinc-400" />Shelfer Admin</Link>
        </div>
        <nav className="flex-1 overflow-y-auto py-3 px-2"><NavItems pathname={pathname} /></nav>
      </aside>
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-14 items-center justify-between border-b bg-white px-4">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger className="md:hidden inline-flex items-center justify-center h-9 w-9 rounded-md hover:bg-gray-100"><Menu className="h-5 w-5" /></SheetTrigger>
            <SheetContent side="left" className="w-60 p-0 bg-zinc-900 border-zinc-800">
              <div className="h-14 flex items-center border-b border-zinc-800 px-4 font-semibold text-white">Admin</div>
              <nav className="py-3 px-2"><NavItems pathname={pathname} onClick={() => setMobileOpen(false)} /></nav>
            </SheetContent>
          </Sheet>
          <div />
          <DropdownMenu>
            <DropdownMenuTrigger className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-sm hover:bg-gray-100">
              <Avatar className="h-7 w-7"><AvatarFallback className="text-xs bg-zinc-200 text-zinc-700">SA</AvatarFallback></Avatar>
              <span className="hidden sm:inline">Super Admin</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => { logout(); router.push("/login"); }}><LogOut className="mr-2 h-4 w-4" />Log out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
