"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useMe } from "@/lib/session";

/** Si ya hay sesión, Inicio de sesión y Crear usuario llevan al Resumen. No pinta nada. */
export function RedirectIfAuthenticated() {
  const router = useRouter();
  const { data: user } = useMe();

  useEffect(() => {
    if (user) router.replace("/dashboard");
  }, [user, router]);

  return null;
}
