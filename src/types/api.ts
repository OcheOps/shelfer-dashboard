export interface ApiSuccess<T> {
  data: T;
  request_id?: string;
}

export interface ApiError {
  error: {
    code: string;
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

export const ERROR_MESSAGES: Record<string, string> = {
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
  payment_request_already_pending: "A payment request of this type is already pending.",
  invalid_request_type: "Invalid request type.",
  invalid_requested_tier: "Invalid plan tier.",
  billing_action_not_allowed: "This billing action is not allowed.",
  whatsapp_not_configured: "WhatsApp is not configured. Please set up WhatsApp first.",
  whatsapp_send_failed: "Failed to send WhatsApp message.",
};
