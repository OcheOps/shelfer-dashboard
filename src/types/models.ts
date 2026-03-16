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

// Billing / Payment Requests
export interface PaymentRequest {
  id: string;
  tenant_id: string;
  subscription_id: string | null;
  requested_tier: string;
  request_type: "new_subscription" | "renewal" | "upgrade";
  status: "pending" | "paid" | "rejected" | "cancelled";
  amount: number;
  currency: string;
  payment_method: string;
  payment_reference: string;
  notes: string;
  requested_by_user_id: string;
  reviewed_by_user_id: string | null;
  review_notes: string;
  created_at: string;
  reviewed_at: string | null;
  updated_at: string;
}

// Onboarding
export interface BusinessProfile {
  id: string;
  tenant_id: string;
  business_name: string;
  business_type: string;
  phone: string;
  email: string;
  country: string;
  state: string;
  city: string;
  address: string;
  timezone: string;
  currency: string;
  created_at: string;
  updated_at: string;
}

export interface OnboardingState {
  status: "not_started" | "in_progress" | "completed" | "paused";
  current_step: string;
  progress_percent: number;
  completed_at: string | null;
}

export interface ChecklistItem {
  id: string;
  tenant_id: string;
  item_key: string;
  status: "pending" | "completed" | "skipped";
  completed_at: string | null;
}

export interface ReadinessSummary {
  has_business_profile: boolean;
  has_branch: boolean;
  has_products: boolean;
  has_opening_stock: boolean;
  has_cashier: boolean;
  has_whatsapp: boolean;
  has_device: boolean;
  is_ready_for_desktop: boolean;
  is_ready_for_reporting: boolean;
}

export interface OnboardingSummary {
  business_profile: BusinessProfile | null;
  state: OnboardingState | null;
  checklist: ChecklistItem[];
  readiness: ReadinessSummary;
}

// Import Jobs
export interface ImportJob {
  id: string;
  tenant_id: string;
  uploaded_by_user_id: string;
  import_type: string;
  source_filename: string;
  file_type: string;
  status: "uploaded" | "parsed" | "validated" | "preview_ready" | "committed" | "failed";
  total_rows: number;
  valid_rows: number;
  invalid_rows: number;
  committed_rows: number;
  mapping: Record<string, string>;
  created_at: string;
  updated_at: string;
  committed_at: string | null;
}

export interface ImportJobRow {
  id: string;
  import_job_id: string;
  row_number: number;
  raw_data: Record<string, string>;
  normalized_data: Record<string, unknown>;
  status: "valid" | "invalid" | "skipped" | "imported";
  error_messages: string[];
  created_at: string;
}

// WhatsApp
export interface WhatsAppConfig {
  id: string;
  tenant_id: string;
  enabled: boolean;
  provider: string;
  business_phone_number_id: string;
  waba_id: string;
  default_country_code: string;
  created_at: string;
  updated_at: string;
}

export interface WhatsAppRecipient {
  id: string;
  tenant_id: string;
  label: string;
  phone_number: string;
  is_active: boolean;
  receives_daily_summary: boolean;
  receives_low_stock_alerts: boolean;
  receives_device_alerts: boolean;
  receives_subscription_alerts: boolean;
  created_at: string;
  updated_at: string;
}

export interface WhatsAppReportSettings {
  id: string;
  tenant_id: string;
  daily_summary_enabled: boolean;
  daily_summary_time: string | null;
  low_stock_alerts_enabled: boolean;
  device_alerts_enabled: boolean;
  subscription_alerts_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface WhatsAppSummary {
  config: WhatsAppConfig | null;
  settings: WhatsAppReportSettings | null;
  recipients: WhatsAppRecipient[];
}

export interface OutboundMessage {
  id: string;
  tenant_id: string;
  channel: string;
  message_type: string;
  recipient_phone: string;
  payload: Record<string, unknown>;
  provider: string;
  provider_message_id: string;
  status: "pending" | "sent" | "failed";
  error_message: string;
  created_at: string;
  sent_at: string | null;
}

// Admin
export interface AdminOverview {
  total_tenants: number;
  active_subscriptions: number;
  inactive_subscriptions: number;
  total_branches: number;
  total_users: number;
  total_devices: number;
  stale_devices: number;
  failed_sync_events: number;
  pending_payments: number;
  recent_imports: number;
}

export interface AdminTenantRow {
  id: string;
  name: string;
  created_at: string;
  subscription_tier: string;
  subscription_status: string;
  branch_count: number;
  user_count: number;
  active_device_count: number;
  stale_device_count: number;
}

export interface AdminTenantDetail {
  id: string;
  name: string;
  created_at: string;
  subscription_tier: string;
  subscription_status: string;
  expires_at: string | null;
  max_branches: number;
  max_users: number;
  branch_count: number;
  user_count: number;
  product_count: number;
  device_count: number;
  stale_device_count: number;
  failed_sync_count: number;
  last_sync_at: string | null;
  pending_payments: number;
}

export interface AdminDeviceRow {
  id: string;
  tenant_id: string;
  tenant_name: string;
  branch_id: string;
  branch_name: string;
  device_code: string;
  app_version: string;
  is_active: boolean;
  last_seen_at: string | null;
  health: "healthy" | "stale" | "offline" | "never_seen";
}

export interface AdminSyncEventRow {
  id: string;
  tenant_id: string;
  tenant_name: string;
  branch_id: string;
  branch_name: string;
  device_id: string;
  device_code: string;
  event_id: string;
  event_type: string;
  status: string;
  error_message: string;
  received_at: string;
  processed_at: string | null;
}
