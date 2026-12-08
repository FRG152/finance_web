import { setupWorker } from "msw/browser";

import { handlers } from "./handlers";
import { applyScenarioFromUrl } from "./store";

// Solo se carga en el navegador con NEXT_PUBLIC_USE_MOCKS=true (import dinámico en src/app/providers.tsx). Ver src/mocks/README.md.

const worker = setupWorker(...handlers);
let started: Promise<unknown> | null = null;

/** Arranca MSW una sola vez. Las peticiones sin handler (assets, Next.js) pasan sin aviso. */
export function startMocks() {
  applyScenarioFromUrl();
  started ??= worker.start({ onUnhandledFrame: "bypass", quiet: true });
  return started;
}
