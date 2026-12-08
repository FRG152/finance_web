import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Enlace del encabezado de una tarjeta ("Ver todas ›"), guía §6.3.
 * `srSuffix` agrega el destino para lectores cuando el texto se repite en la vista.
 */
export function CardLink({ href, children, srSuffix }: { href: string; children: ReactNode; srSuffix?: string }) {
  return (
    <Link href={href} className={cn(buttonVariants({ variant: "ghost" }), "h-8 px-3 text-xs")}>
      <span>
        {children}
        {srSuffix && <span className="sr-only"> {srSuffix}</span>}
      </span>
      <ChevronRight aria-hidden />
    </Link>
  );
}
