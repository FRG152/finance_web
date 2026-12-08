import type { AuthUser } from "@finance/shared";

// Usuario de demostración (D-013). Solo existe mientras los mocks están encendidos.

export const DEMO_USER: AuthUser = {
  id: "usr_demo",
  name: "Ana",
  email: "demo@financeweb.test",
  baseCurrency: "MXN",
};

/** Contraseña del usuario de demostración. Valor de prueba, solo para los mocks. */
export const DEMO_PASSWORD = "Demo12345";
