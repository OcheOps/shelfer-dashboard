export interface Tenant {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface Subscription {
  id: string;
  tenant_id: string;
  tier: "single" | "multi_branch";
  status: "active" | "expired" | "canceled";
  expires_at: string | null;
  max_branches: number;
  max_users: number;
  features: Record<string, boolean>;
  created_at: string;
  updated_at: string;
}

export type Role = "super_admin" | "owner" | "branch_manager" | "cashier";

export interface User {
  id: string;
  tenant_id: string;
  name: string;
  email: string;
  role: Role;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Branch {
  id: string;
  tenant_id: string;
  name: string;
  code: string;
  address: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Device {
  id: string;
  tenant_id: string;
  branch_id: string;
  device_code: string;
  app_version: string;
  last_seen_at: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  tenant_id: string;
  sku: string;
  barcode: string;
  name: string;
  category: string;
  base_price: number;
  cost_price: number;
  reorder_level: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BranchInventory {
  id: string;
  tenant_id: string;
  branch_id: string;
  product_id: string;
  quantity_on_hand: number;
  updated_at: string;
}

export interface Sale {
  id: string;
  tenant_id: string;
  branch_id: string;
  device_id: string;
  cashier_id: string;
  external_sale_ref: string;
  total_amount: number;
  payment_method: string;
  status: "completed" | "refunded" | "voided";
  sold_at: string;
  created_at: string;
}

export interface DailySummary {
  date: string;
  total_sales: number;
  total_revenue: number;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
}
