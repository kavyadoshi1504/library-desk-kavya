import { Prisma } from '@prisma/client';
export const snake = (s: string) =>
  s.replace(/[A-Z]/g, (c) => '_' + c.toLowerCase());
export const camel = (s: string) =>
  s.replace(/_(.)/g, (_, c: string) => c.toUpperCase());
function walk(v: unknown, f: (s: string) => string): unknown {
  if (Array.isArray(v)) return v.map((x) => walk(x, f));
  if (v instanceof Date || Prisma.Decimal.isDecimal(v)) return v;
  if (v && typeof v === 'object')
    return Object.fromEntries(
      Object.entries(v).map(([k, x]) => [f(k), walk(x, f)]),
    );
  return v;
}
export const toSnake = (v: unknown) => walk(v, snake);
export const toCamel = (v: unknown) => walk(v, camel);
