// Interruptor de los mocks (D-001). Next.js reemplaza la variable al compilar.
// Con "true", MSW intercepta las peticiones a la API; con cualquier otro valor, ni siquiera se carga.
export const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS === "true";

let markReady: () => void = () => {};
const ready = new Promise<void>((resolve) => {
  markReady = resolve;
});

/**
 * Se resuelve cuando MSW terminó de arrancar (o falló al intentarlo). `api()` lo espera antes de cada
 * petición con los mocks encendidos, para que ninguna salga antes de que el worker esté listo.
 */
export function whenMocksReady() {
  return ready;
}

/** Lo llama src/app/providers.tsx al terminar `worker.start()` (o al fallar). */
export function setMocksReady() {
  markReady();
}
