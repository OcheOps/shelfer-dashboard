import { api } from "./client";
import type { ApiSuccess, PaginatedResponse } from "@/types/api";
import type {
  LoginResponse, Product, Branch, User, Device, Sale, DailySummary,
  BranchInventory, Subscription, PaymentRequest, OnboardingSummary,
  BusinessProfile, ImportJob, ImportJobRow, WhatsAppSummary, WhatsAppConfig,
  WhatsAppRecipient, WhatsAppReportSettings, OutboundMessage,
  AdminOverview, AdminTenantRow, AdminTenantDetail, AdminDeviceRow, AdminSyncEventRow,
} from "@/types/models";

interface Paging { page?: number; per_page?: number }

// Auth
export const authApi = {
  login: (email: string, password: string) =>
    api.post<ApiSuccess<LoginResponse>>("/auth/login", { email, password }),
  signup: (data: { name: string; owner_name: string; owner_email: string; owner_password: string; tier?: string }) =>
    api.post<ApiSuccess<unknown>>("/tenants", data),
};

// Products
export const productsApi = {
  list: (p?: Paging & { search?: string; updated_since?: string }) => api.get<PaginatedResponse<Product>>("/products", { params: p }),
  getById: (id: string) => api.get<ApiSuccess<Product>>(`/products/${id}`),
  create: (d: { name: string; sku: string; barcode?: string; category?: string; base_price?: number; cost_price?: number; reorder_level?: number }) =>
    api.post<ApiSuccess<Product>>("/products", d),
  update: (id: string, d: Partial<Product>) => api.put<ApiSuccess<Product>>(`/products/${id}`, d),
  deactivate: (id: string) => api.patch<ApiSuccess<{ status: string }>>(`/products/${id}/deactivate`),
};

// Branches
export const branchesApi = {
  list: (p?: Paging) => api.get<PaginatedResponse<Branch>>("/branches", { params: p }),
  create: (d: { name: string; code: string; address?: string }) => api.post<ApiSuccess<Branch>>("/branches", d),
  deactivate: (id: string) => api.patch<ApiSuccess<{ status: string }>>(`/branches/${id}/deactivate`),
};

// Users
export const usersApi = {
  list: (p?: Paging) => api.get<PaginatedResponse<User>>("/users", { params: p }),
  create: (d: { name: string; email: string; password: string; role: string }) => api.post<ApiSuccess<User>>("/users", d),
  updateRole: (id: string, role: string) => api.put<ApiSuccess<{ status: string }>>(`/users/${id}/role`, { role }),
  changePassword: (id: string, new_password: string) => api.put<ApiSuccess<{ status: string }>>(`/users/${id}/password`, { new_password }),
  deactivate: (id: string) => api.patch<ApiSuccess<{ status: string }>>(`/users/${id}/deactivate`),
};

// Devices
export const devicesApi = {
  list: (branch_id: string, p?: Paging) => api.get<PaginatedResponse<Device>>("/devices", { params: { branch_id, ...p } }),
};

// Inventory
export const inventoryApi = {
  list: (branch_id: string, p?: Paging) => api.get<PaginatedResponse<BranchInventory>>("/inventory", { params: { branch_id, ...p } }),
  adjust: (d: { branch_id: string; product_id: string; delta: number; notes?: string }) =>
    api.post<ApiSuccess<{ quantity_on_hand: number }>>("/inventory/adjust", d),
};

// Sales
export const salesApi = {
  list: (p?: Paging) => api.get<PaginatedResponse<Sale>>("/sales", { params: p }),
  dailySummary: (from?: string, to?: string) => api.get<ApiSuccess<DailySummary[]>>("/reports/daily-summary", { params: { from, to } }),
};

// Subscription
export const subscriptionApi = {
  get: () => api.get<ApiSuccess<Subscription>>("/subscription"),
  update: (d: { tier?: string; status?: string }) => api.put<ApiSuccess<Subscription>>("/subscription", d),
};

// Billing
export const billingApi = {
  createRequest: (d: { requested_tier: string; request_type: string; payment_method: string; payment_reference?: string; notes?: string }) =>
    api.post<ApiSuccess<PaymentRequest>>("/billing/requests", d),
  listRequests: (p?: Paging) => api.get<PaginatedResponse<PaymentRequest>>("/billing/requests", { params: p }),
  getRequest: (id: string) => api.get<ApiSuccess<PaymentRequest>>(`/billing/requests/${id}`),
};

// Onboarding
export const onboardingApi = {
  getSummary: () => api.get<ApiSuccess<OnboardingSummary>>("/onboarding"),
  updateProfile: (d: Partial<BusinessProfile>) => api.put<ApiSuccess<BusinessProfile>>("/onboarding/business-profile", d),
  recalculate: () => api.post<ApiSuccess<OnboardingSummary>>("/onboarding/recalculate"),
};

// Imports
export const importsApi = {
  upload: (formData: FormData) => api.post<ApiSuccess<ImportJob>>("/imports/products", formData, { headers: { "Content-Type": undefined as unknown as string } }),
  list: (p?: Paging) => api.get<PaginatedResponse<ImportJob>>("/imports", { params: p }),
  getJob: (id: string) => api.get<ApiSuccess<ImportJob>>(`/imports/${id}`),
  getRows: (id: string, p?: Paging & { status?: string }) => api.get<PaginatedResponse<ImportJobRow>>(`/imports/${id}/rows`, { params: p }),
  commit: (id: string) => api.post<ApiSuccess<ImportJob>>(`/imports/${id}/commit`),
};

// WhatsApp
export const whatsappApi = {
  getConfig: () => api.get<ApiSuccess<WhatsAppSummary>>("/whatsapp/config"),
  updateConfig: (d: { enabled: boolean; provider?: string; business_phone_number_id?: string; default_country_code?: string }) =>
    api.put<ApiSuccess<WhatsAppConfig>>("/whatsapp/config", d),
  addRecipient: (d: { phone_number: string; label?: string; receives_daily_summary?: boolean; receives_low_stock_alerts?: boolean }) =>
    api.post<ApiSuccess<WhatsAppRecipient>>("/whatsapp/recipients", d),
  listRecipients: () => api.get<ApiSuccess<WhatsAppRecipient[]>>("/whatsapp/recipients"),
  updateRecipient: (id: string, d: Partial<WhatsAppRecipient>) => api.put<ApiSuccess<WhatsAppRecipient>>(`/whatsapp/recipients/${id}`, d),
  deactivateRecipient: (id: string) => api.patch<ApiSuccess<{ status: string }>>(`/whatsapp/recipients/${id}/deactivate`),
  updateReportSettings: (d: Partial<WhatsAppReportSettings>) => api.put<ApiSuccess<WhatsAppReportSettings>>("/whatsapp/report-settings", d),
  testSend: (recipient_id: string) => api.post<ApiSuccess<OutboundMessage>>("/whatsapp/test-send", { recipient_id }),
};

// Insights
export const insightsApi = {
  quickSearch: (q: string) => api.get<ApiSuccess<{ id: string; type: string; name: string; subtitle: string }[]>>("/search", { params: { q } }),
  lowStock: (p?: Paging) => api.get<PaginatedResponse<{ product_id: string; product_name: string; sku: string; branch_id: string; branch_name: string; quantity_on_hand: number; reorder_level: number }>>("/insights/low-stock", { params: p }),
  deadStock: (p?: Paging & { days?: number }) => api.get<PaginatedResponse<{ product_id: string; product_name: string; sku: string; branch_name: string; quantity_on_hand: number; last_sold_at: string | null }>>("/insights/dead-stock", { params: p }),
  branchComparison: (from: string, to: string) => api.get<ApiSuccess<{ branch_id: string; branch_name: string; total_sales: number; total_revenue: number; product_count: number; low_stock_count: number }[]>>("/insights/branch-comparison", { params: { from, to } }),
};

// Admin
export const adminApi = {
  overview: () => api.get<ApiSuccess<AdminOverview>>("/admin/overview"),
  listTenants: (p?: Paging & { search?: string; tier?: string; status?: string }) =>
    api.get<PaginatedResponse<AdminTenantRow>>("/admin/tenants", { params: p }),
  getTenantDetail: (id: string) => api.get<ApiSuccess<AdminTenantDetail>>(`/admin/tenants/${id}`),
  listDevices: (p?: Paging & { tenant_id?: string }) => api.get<PaginatedResponse<AdminDeviceRow>>("/admin/devices", { params: p }),
  listSyncEvents: (p?: Paging & { status?: string; tenant_id?: string }) =>
    api.get<PaginatedResponse<AdminSyncEventRow>>("/admin/sync-events", { params: p }),
  listBillingRequests: (p?: Paging & { status?: string }) => api.get<PaginatedResponse<PaymentRequest>>("/admin/billing/requests", { params: p }),
  markPaid: (id: string, d: { payment_reference?: string; review_notes?: string }) =>
    api.patch<ApiSuccess<PaymentRequest>>(`/admin/billing/requests/${id}/mark-paid`, d),
  reject: (id: string, d: { review_notes?: string }) => api.patch<ApiSuccess<PaymentRequest>>(`/admin/billing/requests/${id}/reject`, d),
  listImports: (p?: Paging) => api.get<PaginatedResponse<ImportJob>>("/admin/imports", { params: p }),
  listWhatsAppConfigs: (p?: Paging) => api.get<PaginatedResponse<WhatsAppConfig>>("/admin/whatsapp/configs", { params: p }),
  listWhatsAppMessages: (p?: Paging & { status?: string; tenant_id?: string }) =>
    api.get<PaginatedResponse<OutboundMessage>>("/admin/whatsapp/messages", { params: p }),
};
