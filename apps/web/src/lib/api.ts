// Cliente HTTP hacia el backend (apps/api). La sesión viaja en cookie httpOnly.
import { USE_MOCKS, whenMocksReady } from "@/mocks/config";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

/** Código usado cuando la petición no llega al servidor (sin conexión, API apagada, CORS). */
export const NETWORK_ERROR = "NETWORK_ERROR";

/**
 * Error de la API con la forma del contrato: `{ error: { code, message, fields? } }`.
 * `status` es 0 cuando no hubo respuesta (código `NETWORK_ERROR`).
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields?: Record<string, string>;

  constructor(status: number, code: string, message: string, fields?: Record<string, string>) {
    super(`API ${status} ${code}: ${message}`);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

type ErrorBody = { error?: { code?: unknown; message?: unknown; fields?: unknown } };

function isStringRecord(value: unknown): value is Record<string, string> {
  return (
    typeof value === "object" &&
    value !== null &&
    Object.values(value).every((v) => typeof v === "string")
  );
}

async function toApiError(res: Response): Promise<ApiError> {
  const body = (await res.json().catch(() => null)) as ErrorBody | null;
  const error = body?.error;
  const code = typeof error?.code === "string" ? error.code : "UNKNOWN_ERROR";
  const message = typeof error?.message === "string" ? error.message : res.statusText;
  const fields = isStringRecord(error?.fields) ? error.fields : undefined;
  return new ApiError(res.status, code, message, fields);
}

/** Hace una petición a la API. Lanza `ApiError` si no hay respuesta o si el status no es 2xx. */
export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  if (USE_MOCKS) await whenMocksReady();
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...init,
      credentials: "include",
      headers: { "Content-Type": "application/json", ...init?.headers },
    });
  } catch {
    throw new ApiError(0, NETWORK_ERROR, "No se pudo conectar con el servidor");
  }
  if (!res.ok) {
    throw await toApiError(res);
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return res.json() as Promise<T>;
}
