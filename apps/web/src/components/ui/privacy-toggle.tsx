"use client";

import { Eye, EyeOff } from "lucide-react";

import { Button } from "@/components/ui/button";
import { usePrivacy } from "@/lib/privacy";

/** Botón de ojo para el modo privado (guía §3.3). Va en la barra superior. */
function PrivacyToggle({ className }: { className?: string }) {
  const { hidden, toggle } = usePrivacy();

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggle}
      aria-pressed={hidden}
      aria-label={hidden ? "Mostrar montos" : "Ocultar montos"}
      className={className}
    >
      {hidden ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
    </Button>
  );
}

export { PrivacyToggle };
