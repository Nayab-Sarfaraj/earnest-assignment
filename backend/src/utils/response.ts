export type ApiSuccessResponse<T> = {
  success: true;
  data: T;
  message: string;
};

export type ApiErrorResponse = {
  success: false;
  message: string;
  errors?: Record<string, unknown>;
};

export function successResponse<T>(data: T, message = "OK"): ApiSuccessResponse<T> {
  return { success: true, data, message };
}

export function errorResponse(message: string, errors?: Record<string, unknown>): ApiErrorResponse {
  return errors ? { success: false, message, errors } : { success: false, message };
}

