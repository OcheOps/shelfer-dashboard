import { api } from "./client";
import type { ApiSuccess, PaginatedResponse } from "@/types/api";
import type {
  LoginResponse,
  Product,
  Branch,
  User,
  Device,
  Sale,
  DailySummary,
  BranchInventory,
  Subscription,
} from "@/types/models";

interface PaginationParams {
  page?: number;
  per_page?: number;
}

// Auth
export const authApi = {
  login: (email: string, password: string) =>
    api.post<ApiSuccess<LoginResponse>>("/auth/login", { email, password }),

  refresh: (refresh_token: string) =>
    api.post<ApiSuccess<LoginResponse>>("/auth/refresh", { refresh_token }),
};

// Products
export const productsApi = {
  list: (params?: PaginationParams & { include_inactive?: string }) =>
    api.get<PaginatedResponse<Product>>("/products", { params }),

  getById: (id: string) =>
    api.get<ApiSuccess<Product>>(`/products/${id}`),

  create: (data: {
    name: string;
    sku: string;
    barcode?: string;
    category?: string;
    base_price?: number;
    cost_price?: number;
    reorder_level?: number;
  }) => api.post<ApiSuccess<Product>>("/products", data),

  update: (id: string, data: Partial<Product>) =>
    api.put<ApiSuccess<Product>>(`/products/${id}`, data),

  deactivate: (id: string) =>
    api.patch<ApiSuccess<{ status: string }>>(`/products/${id}/deactivate`),
};

// Branches
export const branchesApi = {
  list: (params?: PaginationParams) =>
    api.get<PaginatedResponse<Branch>>("/branches", { params }),

  getById: (id: string) =>
    api.get<ApiSuccess<Branch>>(`/branches/${id}`),

  create: (data: { name: string; code: string; address?: string }) =>
    api.post<ApiSuccess<Branch>>("/branches", data),

  deactivate: (id: string) =>
    api.patch<ApiSuccess<{ status: string }>>(`/branches/${id}/deactivate`),
};

// Users
export const usersApi = {
  list: (params?: PaginationParams & { include_inactive?: string }) =>
    api.get<PaginatedResponse<User>>("/users", { params }),

  getById: (id: string) =>
    api.get<ApiSuccess<User>>(`/users/${id}`),

  create: (data: {
    name: string;
    email: string;
    password: string;
    role: string;
  }) => api.post<ApiSuccess<User>>("/users", data),

  updateRole: (id: string, role: string) =>
    api.put<ApiSuccess<{ status: string }>>(`/users/${id}/role`, { role }),

  changePassword: (id: string, new_password: string) =>
    api.put<ApiSuccess<{ status: string }>>(`/users/${id}/password`, {
      new_password,
    }),

  deactivate: (id: string) =>
    api.patch<ApiSuccess<{ status: string }>>(`/users/${id}/deactivate`),
};

// Devices
export const devicesApi = {
  list: (branch_id: string, params?: PaginationParams) =>
    api.get<PaginatedResponse<Device>>("/devices", {
      params: { branch_id, ...params },
    }),
};

// Inventory
export const inventoryApi = {
  list: (branch_id: string, params?: PaginationParams) =>
    api.get<PaginatedResponse<BranchInventory>>("/inventory", {
      params: { branch_id, ...params },
    }),

  adjust: (data: {
    branch_id: string;
    product_id: string;
    delta: number;
    notes?: string;
  }) => api.post<ApiSuccess<{ quantity_on_hand: number }>>("/inventory/adjust", data),
};

// Sales
export const salesApi = {
  list: (params?: PaginationParams) =>
    api.get<PaginatedResponse<Sale>>("/sales", { params }),

  dailySummary: (from?: string, to?: string) =>
    api.get<ApiSuccess<DailySummary[]>>("/reports/daily-summary", {
      params: { from, to },
    }),
};

// Subscription
export const subscriptionApi = {
  get: () => api.get<ApiSuccess<Subscription>>("/subscription"),

  update: (data: { tier?: string; status?: string }) =>
    api.put<ApiSuccess<Subscription>>("/subscription", data),
};
