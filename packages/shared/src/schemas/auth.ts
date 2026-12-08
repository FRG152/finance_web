import { z } from 'zod';

// Autenticación (contratos C-30 y C-31). Se valida igual en web y api.
// Los mensajes son los de docs/diseno/sistema-de-diseno.md §6.5: si cambian allá, cambian aquí.

/** Correo recortado y en minúsculas antes de validarlo. */
const emailSchema = z
  .string()
  .trim()
  .min(1, 'Escribe tu correo electrónico.')
  .toLowerCase()
  .pipe(z.email('Escribe un correo válido, por ejemplo tu@correo.com.'));

/** Nombre del usuario: 1 a 60 caracteres, sin espacios al inicio o al final. */
const nameSchema = z
  .string()
  .trim()
  .min(1, 'Escribe tu nombre.')
  .max(60, 'Usa máximo 60 caracteres.');

/**
 * Contraseña nueva: de 8 a 72 caracteres (D-010). No se recorta: los espacios cuentan.
 * Vacía también muestra "Usa al menos 8 caracteres." (§6.5).
 */
const newPasswordSchema = z
  .string()
  .min(8, 'Usa al menos 8 caracteres.')
  .max(72, 'Usa máximo 72 caracteres.');

/** Contraseña al iniciar sesión: solo obligatoria (y con el mismo máximo). La regla de 8 es al crear. */
const currentPasswordSchema = z
  .string()
  .min(1, 'Escribe tu contraseña.')
  .max(72, 'Usa máximo 72 caracteres.');

/** Inicio de sesión: entrada de `POST /api/auth/login` (C-31). */
export const loginSchema = z.object({
  email: emailSchema,
  password: currentPasswordSchema,
});

/**
 * Crear usuario: entrada de `POST /api/auth/register` (C-30).
 * "Confirmar contraseña" es solo del formulario y no forma parte de este esquema.
 */
export const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: newPasswordSchema,
});

/** Usuario autenticado que devuelven C-30 y C-31 dentro de `{ user }`. */
export const authUserSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  email: z.email(),
  baseCurrency: z.string().regex(/^[A-Z]{3}$/), // ISO 4217 de 3 letras (MXN, USD)
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type AuthUser = z.infer<typeof authUserSchema>;
