"use client";

import type { AuthUser } from "@finance/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useCallback } from "react";

import { api, ApiError } from "@/lib/api";
import { queryKeys } from "@/lib/query-client";

/** C-33: `GET /api/auth/me`. Sin sesión (401) devuelve `null`: es un estado válido, no un error. */
async function fetchMe(): Promise<AuthUser | null> {
  try {
    const { user } = await api<{ user: AuthUser }>("/auth/me");
    return user;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

/** Usuario de la sesión: `data` es el usuario, `null` sin sesión, `undefined` mientras carga. */
export function useMe() {
  return useQuery({ queryKey: queryKeys.me, queryFn: fetchMe });
}

/**
 * Guarda el usuario que devolvió Inicio de sesión o Crear usuario.
 * Borra antes la caché para no mostrar datos de otro usuario.
 */
export function useSetSessionUser() {
  const queryClient = useQueryClient();
  return useCallback(
    (user: AuthUser) => {
      queryClient.clear();
      queryClient.setQueryData(queryKeys.me, user);
    },
    [queryClient],
  );
}

/** C-32: `POST /api/auth/logout`. Al terminar limpia la caché y lleva a Inicio de sesión. */
export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: () => api<void>("/auth/logout", { method: "POST" }),
    onSettled: () => {
      queryClient.clear();
      queryClient.setQueryData(queryKeys.me, null);
      router.replace("/login");
    },
  });
}
