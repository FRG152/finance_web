"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Modo privado (ocultar montos), guía §3.3.
 * Por ahora se guarda en localStorage; cuando exista el endpoint de preferencias se sincroniza con el perfil.
 * No necesita provider: cualquier Client Component puede leerlo con usePrivacy().
 */
const STORAGE_KEY = "finance:hide-amounts";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function getSnapshot() {
  return window.localStorage.getItem(STORAGE_KEY) === "1";
}

function getServerSnapshot() {
  return false;
}

export function usePrivacy() {
  const hidden = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setHidden = useCallback((value: boolean) => {
    window.localStorage.setItem(STORAGE_KEY, value ? "1" : "0");
    listeners.forEach((listener) => listener());
  }, []);

  const toggle = useCallback(() => setHidden(!getSnapshot()), [setHidden]);

  return { hidden, setHidden, toggle };
}
