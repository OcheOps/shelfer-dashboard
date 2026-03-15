// Backend response envelope types

export interface ApiSuccess<T> {
  data: T;
  request_id?: string;
}

export interface ApiError {
  error: {
    code: ErrorCode;
    message: string;
  };
  request_id?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    per_page: number;
    total_count: number;
    total_pages: number;
  };
  request_id?: string;
}

export type ErrorCode =
  | "bad_request"
  | "validation_failed"
  | "unauthorized"
  | "forbidden"
  | "not_found"
  | "conflict"
  | "internal_error"
  | "subscription_branch_limit_reached"
  | "subscription_user_limit_reached"
  | "subscription_inactive"
  | "duplicate_event"
  | "invalid_sync_payload"
  | "rate_limited"
  | "service_unavailable";

export const ERROR_MESSAGES: Record<ErrorCode, string> = {
  bad_request: "Invalid request. Please check your input.",
  validation_failed: "Validation failed. Please fix the errors.",
  unauthorized: "Session expired. Please log in again.",
  forbidden: "You don't have permission to do this.",
  not_found: "The requested resource was not found.",
  conflict: "This resource already exists.",
  internal_error: "Something went wrong. Please try again.",
  subscription_branch_limit_reached: "Branch limit reached. Upgrade your plan to add more.",
  subscription_user_limit_reached: "User limit reached. Upgrade your plan to add more.",
  subscription_inactive: "Your subscription is inactive.",
  duplicate_event: "This event was already processed.",
  invalid_sync_payload: "Invalid sync data format.",
  rate_limited: "Too many requests. Please wait a moment.",
  service_unavailable: "Service temporarily unavailable.",
};
