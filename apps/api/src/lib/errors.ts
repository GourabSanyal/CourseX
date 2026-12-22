import type { ContentfulStatusCode } from "hono/utils/http-status";
import {
  API_ERROR_CODES,
  type ApiErrorBody,
  type ApiErrorCode,
} from "@coursex/contracts/api-error";

export class AppError extends Error {
  readonly code: ApiErrorCode | string;
  readonly status: ContentfulStatusCode;
  readonly details?: Record<string, unknown>;

  constructor(
    code: ApiErrorCode | string,
    message: string,
    status: ContentfulStatusCode = 400,
    details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status;
    this.details = details;
  }

  toJSON(): ApiErrorBody {
    return {
      error: {
        code: this.code,
        message: this.message,
        ...(this.details ? { details: this.details } : {}),
      },
    };
  }
}

export function unauthorized(message = "Unauthorized") {
  return new AppError(API_ERROR_CODES.UNAUTHORIZED, message, 401);
}

export function forbidden(message = "Forbidden") {
  return new AppError(API_ERROR_CODES.FORBIDDEN, message, 403);
}

export function notFound(code: string, message: string) {
  return new AppError(code, message, 404);
}

export function validationError(
  message: string,
  details?: Record<string, unknown>,
) {
  return new AppError(API_ERROR_CODES.VALIDATION_ERROR, message, 400, details);
}
