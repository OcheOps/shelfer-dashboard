"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/lib/auth/store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { LayoutDashboard, Package, Upload, Warehouse, ShoppingCart, Store, Users, Monitor, CreditCard, Receipt, MessageSquare, Rocket, LogOut, Menu } from "lucide-react";
import type { Role } from "@/types/models";

const nav = [
  { label: "Overview", href: "/app/overview", icon: LayoutDashboard },
  { label: "Onboarding", href: "/app/onboarding", icon: Rocket },
  { label: "Products", href: "/app/products", icon: Package },
  { label: "Imports", href: "/app/imports", icon: Upload },
  { label: "Inventory", href: "/app/inventory", icon: Warehouse },
  { label: "Sales", href: "/app/sales", icon: ShoppingCart },
  { label: "Branches", href: "/app/branches", icon: Store, roles: ["super_admin", "owner"] as Role[] },
  { label: "Users", href: "/app/users", icon: Users, roles: ["super_admin", "owner", "branch_manager"] as Role[] },
  { label: "Devices", href: "/app/devices", icon: Monitor },
  { label: "Subscription", href: "/app/subscription", icon: CreditCard, roles: ["super_admin", "owner"] as Role[] },
  { label: "Billing", href: "/app/billing", icon: Receipt, roles: ["super_admin", "owner"] as Role[] },
  { label: "WhatsApp", href: "/app/whatsapp", icon: MessageSquare, roles: ["super_admin", "owner"] as Role[] },
];

function NavItems({ pathname, role, onClick }: { pathname: string; role?: Role; onClick?: () => void }) {
  return (
    <>
      {nav.filter((i) => !i.roles || (role && i.roles.includes(role))).map((item) => (
        <Link key={item.href} href={item.href} onClick={onClick}
          className={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
            pathname.startsWith(item.href) ? "bg-emerald-50 text-emerald-700" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900")}>
          <item.icon className="h-4 w-4" />{item.label}
        </Link>
      ))}
    </>
  );
}

export default function TenantLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, accessToken, logout } = useAuthStore();
  const [ready, setReady] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Wait for Zustand persist to hydrate from localStorage
  useEffect(() => {
    const unsub = useAuthStore.persist.onFinishHydration(() => setHydrated(true));
    // If already hydrated (hot reload), set immediately
    if (useAuthStore.persist.hasHydrated()) setHydrated(true);
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const s = useAuthStore.getState();
    if (!s.accessToken) { router.replace("/login"); return; }
    if (s.user?.role === "super_admin") { router.replace("/admin/overview"); return; }
    if (s.user?.role === "cashier") { router.replace("/login"); return; }
    setReady(true);
  }, [hydrated, accessToken, user, router]);

  if (!ready) return <div className="flex h-screen items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-emerald-600" /></div>;

  return (
    <div className="flex h-screen bg-gray-50">
      <aside className="hidden md:flex md:w-60 md:flex-col border-r bg-white">
        <div className="flex h-14 items-center border-b px-4">
          <Link href="/app/overview" className="flex items-center gap-2 font-semibold text-lg"><Store className="h-5 w-5 text-emerald-600" />Shelfer OS</Link>
        </div>
        <nav className="flex-1 overflow-y-auto py-3 px-2"><NavItems pathname={pathname} role={user?.role} /></nav>
      </aside>
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-14 items-center justify-between border-b bg-white px-4">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger className="md:hidden inline-flex items-center justify-center h-9 w-9 rounded-md hover:bg-gray-100"><Menu className="h-5 w-5" /></SheetTrigger>
            <SheetContent side="left" className="w-60 p-0">
              <div className="h-14 flex items-center border-b px-4 font-semibold">Shelfer OS</div>
              <nav className="py-3 px-2"><NavItems pathname={pathname} role={user?.role} onClick={() => setMobileOpen(false)} /></nav>
            </SheetContent>
          </Sheet>
          <div />
          <DropdownMenu>
            <DropdownMenuTrigger className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-sm hover:bg-gray-100">
              <Avatar className="h-7 w-7"><AvatarFallback className="text-xs bg-emerald-100 text-emerald-700">{user?.role?.charAt(0).toUpperCase()}</AvatarFallback></Avatar>
              <span className="hidden sm:inline capitalize">{user?.role?.replace("_", " ")}</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem disabled className="text-xs text-gray-400">{user?.role}</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => { logout(); router.push("/login"); }}><LogOut className="mr-2 h-4 w-4" />Log out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
