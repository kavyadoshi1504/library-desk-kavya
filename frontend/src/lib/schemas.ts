import { z } from 'zod';
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { ApiError } from './api';
const ISBN = /^(97[89])?\d{9}[\dX]$/;
export const cleanIsbn = (v: string) => v.replace(/[-\s]/g, '');
export const isValidIsbn = (v: string) => ISBN.test(cleanIsbn(v));
export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
});
export type LoginValues = z.infer<typeof loginSchema>;
export const bookSchema = z.object({
  isbn: z
    .string()
    .trim()
    .refine((v) => v === '' || isValidIsbn(v), 'Enter a valid ISBN-10 or ISBN-13'),
  title: z.string().trim().min(1, 'Title is required'),
  authors: z
    .array(z.object({ name: z.string().trim().min(1, 'Author name is required') }))
    .min(1, 'Add at least one author'),
  category: z.string().trim(),
  total_copies: z.string().regex(/^[1-9]\d*$/, 'Enter a whole number, 1 or more'),
});
export type BookFormValues = z.infer<typeof bookSchema>;
export const memberSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  email: z.string().trim().email('Enter a valid email address'),
  phone: z.string().trim(),
});
export type MemberFormValues = z.infer<typeof memberSchema>;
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
