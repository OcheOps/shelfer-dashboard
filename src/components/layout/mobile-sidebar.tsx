"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/lib/auth/store";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  Package,
  Warehouse,
  ShoppingCart,
  Store,
  Users,
  Monitor,
  CreditCard,
  Menu,
} from "lucide-react";
import type { Role } from "@/types/models";

const navItems = [
  { label: "Overview", href: "/overview", icon: LayoutDashboard },
  { label: "Products", href: "/products", icon: Package },
  { label: "Inventory", href: "/inventory", icon: Warehouse },
  { label: "Sales", href: "/sales", icon: ShoppingCart },
  { label: "Branches", href: "/branches", icon: Store, roles: ["super_admin", "owner"] as Role[] },
  { label: "Users", href: "/users", icon: Users, roles: ["super_admin", "owner", "branch_manager"] as Role[] },
  { label: "Devices", href: "/devices", icon: Monitor },
  { label: "Subscription", href: "/subscription", icon: CreditCard, roles: ["super_admin", "owner"] as Role[] },
];

export function MobileSidebar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const role = useAuthStore((s) => s.user?.role);

  const visibleItems = navItems.filter(
    (item) => !item.roles || (role && item.roles.includes(role))
  );

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="inline-flex items-center justify-center h-9 w-9 rounded-md hover:bg-gray-100 md:hidden">
        <Menu className="h-5 w-5" />
      </SheetTrigger>
      <SheetContent side="left" className="w-60 p-0">
        <div className="flex h-14 items-center border-b px-4">
          <span className="font-semibold text-lg">Shelfer OS</span>
        </div>
        <nav className="flex-1 py-3 px-2">
          {visibleItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium",
                  isActive
                    ? "bg-emerald-50 text-emerald-700"
                    : "text-gray-600 hover:bg-gray-50"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
