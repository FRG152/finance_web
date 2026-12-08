import type { Metadata } from "next";

import { DashboardView } from "./_components/dashboard-view";

export const metadata: Metadata = {
  title: "Resumen",
};

/** Resumen (guía §6.3): datos de C-20 del mes en curso (D-014). */
export default function DashboardPage() {
  return <DashboardView />;
}
