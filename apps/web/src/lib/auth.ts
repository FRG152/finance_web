import type { AuthUser, LoginInput, RegisterInput } from "@finance/shared";

import { api, ApiError } from "@/lib/api";

type AuthResponse = { user: AuthUser };

/** C-31: `POST /api/auth/login`. La API deja la cookie de sesión. */
export function login(input: LoginInput) {
  return api<AuthResponse>("/auth/login", { method: "POST", body: JSON.stringify(input) });
}

/** C-30: `POST /api/auth/register`. La API crea el usuario y deja la cookie de sesión. */
export function register(input: RegisterInput) {
  return api<AuthResponse>("/auth/register", { method: "POST", body: JSON.stringify(input) });
}

/** Mensajes de error de formulario (FormError) de docs/diseno/sistema-de-diseno.md §6.5. */
export const AUTH_FORM_ERRORS = {
  invalidCredentials: "Correo o contraseña incorrectos.",
  validation: "Revisa los datos e inténtalo de nuevo.",
  rateLimited: "Demasiados intentos. Espera un momento e inténtalo de nuevo.",
  network: "No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.",
  unexpected: "Algo salió mal de nuestro lado. Inténtalo de nuevo en unos minutos.",
} as const;

/** Mensaje bajo Correo cuando la API responde 409 `EMAIL_TAKEN` (§6.5). */
export const EMAIL_TAKEN_MESSAGE = "Ya existe un usuario con este correo. Inicia sesión o usa otro correo.";

/**
 * Mensaje general para un error que no se muestra bajo un campo:
 * límite de intentos, sin conexión, validación sin `fields` o cualquier otro (500 incluido).
 */
export function authFormErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) return AUTH_FORM_ERRORS.unexpected;
  switch (error.code) {
    case "NETWORK_ERROR":
      return AUTH_FORM_ERRORS.network;
    case "RATE_LIMITED":
      return AUTH_FORM_ERRORS.rateLimited;
    case "VALIDATION_ERROR":
      return AUTH_FORM_ERRORS.validation;
    case "INVALID_CREDENTIALS":
      return AUTH_FORM_ERRORS.invalidCredentials;
    default:
      return AUTH_FORM_ERRORS.unexpected;
  }
}
