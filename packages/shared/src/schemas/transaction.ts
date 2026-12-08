import { z } from 'zod';
import { TRANSACTION_STATUSES, TRANSACTION_TYPES } from '../enums.js';

/** Datos para crear una transacción. Se valida igual en web y api. */
export const createTransactionSchema = z
  .object({
    type: z.enum(TRANSACTION_TYPES),
    amount: z.number().int().positive(), // centavos, siempre positivo
    date: z.coerce.date(),
    accountId: z.string().min(1),
    toAccountId: z.string().min(1).optional(), // solo transferencias
    categoryId: z.string().min(1).optional(),
    description: z.string().trim().max(200).optional(),
    note: z.string().trim().max(1000).optional(),
    status: z.enum(TRANSACTION_STATUSES).default('cleared'),
    tagIds: z.array(z.string()).default([]),
  })
  .refine((t) => t.type !== 'transfer' || !!t.toAccountId, {
    message: 'Una transferencia requiere cuenta destino',
    path: ['toAccountId'],
  })
  .refine((t) => t.type !== 'transfer' || t.toAccountId !== t.accountId, {
    message: 'La cuenta destino debe ser distinta de la de origen',
    path: ['toAccountId'],
  });

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
