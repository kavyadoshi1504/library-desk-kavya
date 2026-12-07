import { z } from 'zod';
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { ApiError } from './api';
const ISBN = /^(97[89])?\d{9}[\dX]$/;
export const cleanIsbn = (v: string) => v.replace(/[-\s]/g, '');
export const isValidIsbn = (v: string) => ISBN.test(cleanIsbn(v));
export const loginSchema = z.object({
  email: z.string().trim().email('emailInvalid'),
  password: z.string().min(1, 'passwordRequired'),
});
export type LoginValues = z.infer<typeof loginSchema>;
export const bookSchema = z.object({
  isbn: z
    .string()
    .trim()
    .refine((v) => v === '' || isValidIsbn(v), 'isbnInvalid'),
  title: z.string().trim().min(1, 'titleRequired'),
  authors: z
    .array(z.object({ name: z.string().trim().min(1, 'authorNameRequired') }))
    .min(1, 'authorsRequired'),
  category: z.string().trim(),
  total_copies: z.string().regex(/^[1-9]\d*$/, 'copiesInvalid'),
});
export type BookFormValues = z.infer<typeof bookSchema>;
export const memberSchema = z.object({
  name: z.string().trim().min(1, 'nameRequired'),
  email: z.string().trim().email('emailInvalid'),
  phone: z.string().trim(),
});
export type MemberFormValues = z.infer<typeof memberSchema>;
export const staffSchema = z.object({
  email: z.string().trim().email('emailInvalid'),
  password: z.string().min(10, 'passwordTooShort'),
  role: z.enum(['admin', 'librarian']),
});
export type StaffFormValues = z.infer<typeof staffSchema>;
export function applyServerError<T extends FieldValues>(
  err: unknown,
  setError: UseFormSetError<T>,
  fields: readonly string[],
): string | null {
  const message = err instanceof ApiError ? err.message : 'Something went wrong. Please try again.';
  const rest: string[] = [];
  for (const part of message.split('; ')) {
    const field = fields.find((f) => {
      const camel = f.replace(/_(.)/g, (_, c: string) => c.toUpperCase());
      return new RegExp(`\\b(${f}|${camel})\\b`, 'i').test(part);
    });
    if (field) setError(field as Path<T>, { message: part });
    else rest.push(part);
  }
  return rest.length ? rest.join(' ') : null;
}
