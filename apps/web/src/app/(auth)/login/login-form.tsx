'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginInput } from '@finance/shared';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { FieldError, FormError } from '@/components/ui/form-message';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PasswordInput } from '@/components/ui/password-input';
import { ApiError } from '@/lib/api';
import { authFormErrorMessage, login } from '@/lib/auth';
import { useSetSessionUser } from '@/lib/session';
import { focusOnMount, useFormError } from '@/lib/use-form-error';

const FIELDS = ['email', 'password'] as const satisfies readonly (keyof LoginInput)[];

/** Formulario de Inicio de sesión. Diseño y textos: docs/diseno/sistema-de-diseno.md §6.5. */
export function LoginForm() {
  const router = useRouter();
  const formError = useFormError();
  const setSessionUser = useSetSessionUser();

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginInput) => {
    formError.clear();
    try {
      const { user } = await login(values);
      setSessionUser(user);
      router.push('/dashboard');
    } catch (error) {
      handleError(error);
    }
  };

  function handleError(error: unknown) {
    if (error instanceof ApiError && error.code === 'VALIDATION_ERROR' && error.fields) {
      const known = FIELDS.filter((field) => error.fields?.[field]);
      if (known.length > 0) {
        known.forEach((field, i) =>
          setError(field, { message: error.fields?.[field] }, { shouldFocus: i === 0 }),
        );
        return;
      }
    }
    if (error instanceof ApiError && error.code === 'INVALID_CREDENTIALS') {
      setValue('password', '');
    }
    formError.show(authFormErrorMessage(error));
  }

  const emailError = errors.email?.message;
  const passwordError = errors.password?.message;

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <h1 className="text-2xl font-medium tracking-tight">Inicio de sesión</h1>
        <p className="text-sm text-muted-foreground">Entra para ver a dónde se va tu dinero.</p>
      </header>

      <FormError key={formError.key} ref={focusOnMount}>
        {formError.message}
      </FormError>

      <form
        noValidate
        // Mientras dura la petición, los envíos repetidos (Enter) se ignoran (§6.5).
        onSubmit={isSubmitting ? (event) => event.preventDefault() : handleSubmit(onSubmit)}
        className="space-y-4"
      >
        <div className="space-y-1.5">
          <Label htmlFor="email">Correo electrónico</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="tu@correo.com"
            aria-invalid={!!emailError}
            aria-describedby={emailError ? 'email-error' : undefined}
            {...register('email')}
          />
          <FieldError id="email-error">{emailError}</FieldError>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Contraseña</Label>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            aria-invalid={!!passwordError}
            aria-describedby={passwordError ? 'password-error' : undefined}
            {...register('password')}
          />
          <FieldError id="password-error">{passwordError}</FieldError>
        </div>

        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          {isSubmitting ? 'Iniciando sesión…' : 'Iniciar sesión'}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        ¿No tienes usuario?{' '}
        <Link
          href="/registro"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Crear usuario
        </Link>
      </p>
    </div>
  );
}
