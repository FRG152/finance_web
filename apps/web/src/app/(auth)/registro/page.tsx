import type { Metadata } from "next";

import { RegisterForm } from "./register-form";

export const metadata: Metadata = {
  title: "Crear usuario",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
