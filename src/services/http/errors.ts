import axios from "axios";
import { ZodError } from "zod";
import { ApiErrorPayloadSchema } from "@/contracts";

export class AppApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly fieldErrors?: Record<string, string>;

  constructor(params: {
    message: string;
    status: number;
    code: string;
    fieldErrors?: Record<string, string>;
  }) {
    super(params.message);
    this.name = "AppApiError";
    this.status = params.status;
    this.code = params.code;
    this.fieldErrors = params.fieldErrors;
  }
}

export function normalizeApiError(error: unknown): AppApiError {
  if (error instanceof AppApiError) {
    return error;
  }

  if (error instanceof ZodError) {
    return new AppApiError({
      message: "Received an unexpected response format from the server.",
      status: 500,
      code: "CONTRACT_VALIDATION_ERROR",
    });
  }

  if (axios.isAxiosError(error)) {
    const status = error.response?.status ?? 0;
    const parsedPayload = ApiErrorPayloadSchema.safeParse(error.response?.data);

    if (parsedPayload.success) {
      return new AppApiError({
        message: parsedPayload.data.message,
        status,
        code: parsedPayload.data.code,
        fieldErrors: parsedPayload.data.fieldErrors,
      });
    }

    if (error.code === "ERR_CANCELED") {
      return new AppApiError({
        message: "Request was cancelled.",
        status: 0,
        code: "REQUEST_CANCELLED",
      });
    }

    if (!error.response) {
      return new AppApiError({
        message: "Unable to reach the server. Please check your connection and try again.",
        status: 0,
        code: "NETWORK_ERROR",
      });
    }

    return new AppApiError({
      message: error.message || "Request failed.",
      status,
      code: `HTTP_${status}`,
    });
  }

  if (error instanceof Error) {
    return new AppApiError({
      message: error.message,
      status: 500,
      code: "UNKNOWN_ERROR",
    });
  }

  return new AppApiError({
    message: "An unexpected error occurred.",
    status: 500,
    code: "UNKNOWN_ERROR",
  });
}
