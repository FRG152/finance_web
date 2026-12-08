"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, type RegisterInput } from "@finance/shared";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { FieldError, FieldHint, FormError } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { ApiError } from "@/lib/api";
import { authFormErrorMessage, EMAIL_TAKEN_MESSAGE, register as registerUser } from "@/lib/auth";
import { useSetSessionUser } from "@/lib/session";
import { focusOnMount, useFormError } from "@/lib/use-form-error";

/** "Confirmar contraseña" solo existe en el formulario: no viaja a la API (C-30). */
const passwordPair = registerSchema
  .pick({ password: true })
  .extend({ confirmPassword: z.string().min(1, "Vuelve a escribir tu contraseña.") });

const registerFormSchema = registerSchema
  .extend({ confirmPassword: z.string().min(1, "Vuelve a escribir tu contraseña.") })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Las contraseñas no coinciden.",
    path: ["confirmPassword"],
    // Compara aunque Nombre o Correo tengan errores, pero solo si las dos contraseñas son válidas.
    when: (payload) => passwordPair.safeParse(payload.value).success,
  });

type RegisterFormValues = z.infer<typeof registerFormSchema>;

const API_FIELDS = ["name", "email", "password"] as const satisfies readonly (keyof RegisterInput)[];

/** Formulario de Crear usuario. Diseño y textos: docs/diseno/sistema-de-diseno.md §6.5. */
export function RegisterForm() {
  const router = useRouter();
  const formError = useFormError();
  const setSessionUser = useSetSessionUser();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });

  const onSubmit = async ({ name, email, password }: RegisterFormValues) => {
    formError.clear();
    try {
      const { user } = await registerUser({ name, email, password });
      setSessionUser(user);
      router.push("/dashboard"); // D-010: entra directo al Resumen.
    } catch (error) {
      handleError(error);
    }
  };

  function handleError(error: unknown) {
    if (error instanceof ApiError && error.code === "EMAIL_TAKEN") {
      setError("email", { message: EMAIL_TAKEN_MESSAGE }, { shouldFocus: true });
      return;
    }
    if (error instanceof ApiError && error.code === "VALIDATION_ERROR" && error.fields) {
      const known = API_FIELDS.filter((field) => error.fields?.[field]);
      if (known.length > 0) {
        known.forEach((field, i) => setError(field, { message: error.fields?.[field] }, { shouldFocus: i === 0 }));
        return;
      }
    }
    formError.show(authFormErrorMessage(error));
  }

  const nameError = errors.name?.message;
  const emailError = errors.email?.message;
  const passwordError = errors.password?.message;
  const confirmError = errors.confirmPassword?.message;

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <h1 className="text-2xl font-medium tracking-tight">Crear usuario</h1>
        <p className="text-sm text-muted-foreground">Empieza a controlar tu dinero en un minuto.</p>
      </header>

      <FormError key={formError.key} ref={focusOnMount}>{formError.message}</FormError>

      <form
        noValidate
        // Mientras dura la petición, los envíos repetidos (Enter) se ignoran (§6.5).
        onSubmit={isSubmitting ? (event) => event.preventDefault() : handleSubmit(onSubmit)}
        className="space-y-4"
      >
        <div className="space-y-1.5">
          <Label htmlFor="name">Nombre</Label>
          <Input
            id="name"
            type="text"
            autoComplete="name"
            aria-invalid={!!nameError}
            aria-describedby={nameError ? "name-error" : undefined}
            {...register("name")}
          />
          <FieldError id="name-error">{nameError}</FieldError>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email">Correo electrónico</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="tu@correo.com"
            aria-invalid={!!emailError}
            aria-describedby={emailError ? "email-error" : undefined}
            {...register("email")}
          />
          <FieldError id="email-error">{emailError}</FieldError>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Contraseña</Label>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            aria-invalid={!!passwordError}
            aria-describedby={passwordError ? "password-hint password-error" : "password-hint"}
            {...register("password")}
          />
          <FieldHint id="password-hint">De 8 a 72 caracteres.</FieldHint>
          <FieldError id="password-error">{passwordError}</FieldError>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="confirmPassword">Confirmar contraseña</Label>
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            aria-invalid={!!confirmError}
            aria-describedby={confirmError ? "confirmPassword-error" : undefined}
            {...register("confirmPassword")}
          />
          <FieldError id="confirmPassword-error">{confirmError}</FieldError>
        </div>

        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          {isSubmitting ? "Creando usuario…" : "Crear usuario"}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        ¿Ya tienes usuario?{" "}
        <Link href="/login" className="font-medium text-foreground underline-offset-4 hover:underline">
          Inicia sesión
        </Link>
      </p>
    </div>
  );
}
