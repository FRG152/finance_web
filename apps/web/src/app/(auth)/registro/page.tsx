import type { Metadata } from "next";

import { RedirectIfAuthenticated } from "../redirect-if-authenticated";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = {
  title: "Crear usuario",
};

export default function RegisterPage() {
  return (
    <>
      <RedirectIfAuthenticated />
      <RegisterForm />
    </>
  );
}
