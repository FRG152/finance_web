"use client";

import { useSyncExternalStore } from "react";

/**
 * Hora local del usuario para el saludo y "hoy" de la tendencia (guía §6.3).
 * No se lee durante el prerender: en el servidor y en la hidratación vale `null`, y el cliente lo
 * completa justo después. Se actualiza cada minuto por si la página queda abierta al cambiar de día.
 *
 * AuthUser aún no trae zona horaria, así que se usa la del navegador.
 */
type LocalClock = { today: string; hour: number };

function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(id);
}

/** Valor como texto para que React compare instantáneas estables ("2026-12-08|9"). */
function getSnapshot() {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}|${now.getHours()}`;
}

function getServerSnapshot() {
  return null;
}

export function useLocalClock(): LocalClock | null {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  if (!snapshot) return null;
  const [today, hour] = snapshot.split("|");
  return { today, hour: Number(hour) };
}

/** Saludo según la hora (guía §6.3). Sin hora conocida: "Hola". */
export function greetingFor(hour: number | undefined) {
  if (hour === undefined) return "Hola";
  if (hour >= 5 && hour < 12) return "Buenos días";
  if (hour >= 12 && hour < 19) return "Buenas tardes";
  return "Buenas noches";
}
