import type { AuthUser } from "@finance/shared";

// Estado de los mocks, guardado en localStorage para que sobreviva al recargar (D-013).
// Solo lo usan los handlers de MSW, que corren en el navegador.

const SESSION_KEY = "finance:mock-session";
const USERS_KEY = "finance:mock-users";
const SCENARIO_KEY = "finance:mock-scenario";
const DELAY_KEY = "finance:mock-delay";

/** Demora por defecto de cada respuesta, para ver los estados de carga. */
export const DEFAULT_DELAY_MS = 600;

/** Escenarios del Resumen (C-20). "auto": normal para el usuario de demostración, vacío para los demás. */
export const SUMMARY_SCENARIOS = ["auto", "normal", "empty", "error"] as const;
export type SummaryScenario = (typeof SUMMARY_SCENARIOS)[number];

function read<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? null : (JSON.parse(raw) as T);
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sin localStorage (modo privado estricto): la sesión ficticia dura solo esta página.
  }
}

// ---------- Sesión ficticia ----------

export function getSessionUser(): AuthUser | null {
  return read<AuthUser>(SESSION_KEY);
}

export function setSessionUser(user: AuthUser | null) {
  write(SESSION_KEY, user);
}

// ---------- Usuarios creados con C-30 ----------

export function getRegisteredUsers(): AuthUser[] {
  return read<AuthUser[]>(USERS_KEY) ?? [];
}

export function addRegisteredUser(user: AuthUser) {
  write(USERS_KEY, [...getRegisteredUsers(), user]);
}

// ---------- Escenarios ----------

export function getSummaryScenario(): SummaryScenario {
  const value = read<string>(SCENARIO_KEY);
  return SUMMARY_SCENARIOS.find((s) => s === value) ?? "auto";
}

export function getDelayMs(): number {
  const value = read<number>(DELAY_KEY);
  return typeof value === "number" && value >= 0 ? value : DEFAULT_DELAY_MS;
}

/**
 * Lee los escenarios de la URL y los guarda (README de mocks):
 * `?mock-summary=error|empty|normal|auto` y `?mock-delay=<ms>` (`default` vuelve a 600 ms).
 */
export function applyScenarioFromUrl() {
  const params = new URLSearchParams(window.location.search);

  const summary = params.get("mock-summary");
  if (summary !== null) {
    const scenario = SUMMARY_SCENARIOS.find((s) => s === summary) ?? "auto";
    write(SCENARIO_KEY, scenario === "auto" ? null : scenario);
  }

  const delay = params.get("mock-delay");
  if (delay !== null) {
    const ms = Number(delay);
    write(DELAY_KEY, delay !== "default" && Number.isFinite(ms) && ms >= 0 ? ms : null);
  }
}
