import { loginSchema, registerSchema, type AuthUser } from "@finance/shared";
import { delay, http, HttpResponse } from "msw";
import type { z } from "zod";

import { API_URL } from "@/lib/api";
import { buildDemoDashboardSummary, buildEmptyDashboardSummary, DEMO_PASSWORD, DEMO_USER } from "./data";
import {
  addRegisteredUser,
  getDelayMs,
  getRegisteredUsers,
  getSessionUser,
  getSummaryScenario,
  setSessionUser,
} from "./store";

// Handlers de MSW con la forma exacta de docs/plan/contratos-api.md.
// Usan la misma URL base que src/lib/api.ts, así que las pantallas no saben si hablan con los mocks.

const url = (path: string) => `${API_URL}${path}`;

/** Cuerpo de error del contrato: `{ error: { code, message, fields? } }`. */
function apiError(status: number, code: string, message: string, fields?: Record<string, string>) {
  return HttpResponse.json({ error: { code, message, ...(fields && { fields }) } }, { status });
}

const unauthorized = () => apiError(401, "UNAUTHORIZED", "Inicia sesión para continuar.");

/** Primer mensaje de cada campo, como lo mandaría la API en un VALIDATION_ERROR. */
function toFields(error: z.ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "");
    if (key && !fields[key]) fields[key] = issue.message;
  }
  return fields;
}

async function readJson(request: Request): Promise<unknown> {
  return request.json().catch(() => null);
}

/** Demora configurable (escenarios del README) para ver los estados de carga. */
const wait = () => delay(getDelayMs());

export const handlers = [
  // C-31: solo acepta al usuario de demostración.
  http.post(url("/auth/login"), async ({ request }) => {
    await wait();
    const parsed = loginSchema.safeParse(await readJson(request));
    if (!parsed.success) {
      return apiError(400, "VALIDATION_ERROR", "Revisa los datos.", toFields(parsed.error));
    }
    const { email, password } = parsed.data;
    if (email !== DEMO_USER.email || password !== DEMO_PASSWORD) {
      return apiError(401, "INVALID_CREDENTIALS", "Correo o contraseña incorrectos.");
    }
    setSessionUser(DEMO_USER);
    return HttpResponse.json({ user: DEMO_USER });
  }),

  // C-30: crea el usuario en el almacenamiento de los mocks y abre su sesión.
  http.post(url("/auth/register"), async ({ request }) => {
    await wait();
    const parsed = registerSchema.safeParse(await readJson(request));
    if (!parsed.success) {
      return apiError(400, "VALIDATION_ERROR", "Revisa los datos.", toFields(parsed.error));
    }
    const { name, email } = parsed.data;
    const taken = email === DEMO_USER.email || getRegisteredUsers().some((u) => u.email === email);
    if (taken) {
      return apiError(409, "EMAIL_TAKEN", "Ya existe un usuario con este correo.");
    }
    const user: AuthUser = { id: `usr_${crypto.randomUUID()}`, name, email, baseCurrency: "MXN" };
    addRegisteredUser(user);
    setSessionUser(user);
    return HttpResponse.json({ user }, { status: 201 });
  }),

  // C-32: borra la sesión ficticia.
  http.post(url("/auth/logout"), async () => {
    await wait();
    setSessionUser(null);
    return new HttpResponse(null, { status: 204 });
  }),

  // C-33: usuario de la sesión ficticia.
  http.get(url("/auth/me"), async () => {
    await wait();
    const user = getSessionUser();
    return user ? HttpResponse.json({ user }) : unauthorized();
  }),

  // C-20: "normal" para el usuario de demostración y "vacío" para un usuario nuevo.
  http.get(url("/dashboard/summary"), async () => {
    await wait();
    const user = getSessionUser();
    if (!user) return unauthorized();

    const scenario = getSummaryScenario();
    if (scenario === "error") {
      return apiError(500, "INTERNAL_ERROR", "Error forzado por el escenario de mocks.");
    }
    const useDemo = scenario === "normal" || (scenario === "auto" && user.id === DEMO_USER.id);
    return HttpResponse.json(useDemo ? buildDemoDashboardSummary() : buildEmptyDashboardSummary());
  }),
];
