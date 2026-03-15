"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/lib/auth/store";
import type { Role } from "@/types/models";
import {
  LayoutDashboard,
  Package,
  Warehouse,
  ShoppingCart,
  Store,
  Users,
  Monitor,
  CreditCard,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: Role[];
}

const navItems: NavItem[] = [
  { label: "Overview", href: "/overview", icon: LayoutDashboard },
  { label: "Products", href: "/products", icon: Package },
  { label: "Inventory", href: "/inventory", icon: Warehouse },
  { label: "Sales", href: "/sales", icon: ShoppingCart },
  {
    label: "Branches",
    href: "/branches",
    icon: Store,
    roles: ["super_admin", "owner"],
  },
  {
    label: "Users",
    href: "/users",
    icon: Users,
    roles: ["super_admin", "owner", "branch_manager"],
  },
  { label: "Devices", href: "/devices", icon: Monitor },
  {
    label: "Subscription",
    href: "/subscription",
    icon: CreditCard,
    roles: ["super_admin", "owner"],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const role = user?.role;

  const visibleItems = navItems.filter(
    (item) => !item.roles || (role && item.roles.includes(role))
  );

  return (
    <aside className="hidden md:flex md:w-60 md:flex-col border-r bg-white">
      <div className="flex h-14 items-center border-b px-4">
        <Link href="/overview" className="flex items-center gap-2 font-semibold text-lg">
          <Store className="h-5 w-5 text-emerald-600" />
          <span>Shelfer OS</span>
        </Link>
      </div>
      <nav className="flex-1 overflow-y-auto py-3 px-2">
        {visibleItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-emerald-50 text-emerald-700"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
