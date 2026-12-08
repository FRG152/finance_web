import type { Metadata } from "next";

import { RedirectIfAuthenticated } from "../redirect-if-authenticated";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Inicio de sesión",
};

export default function LoginPage() {
  return (
    <>
      <RedirectIfAuthenticated />
      <LoginForm />
    </>
  );
}
