import type { Paging } from '@/types/api';
const BASE = '/api/v1';
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}
export async function unwrap<T>(res: Response): Promise<T> {
  let body: { success?: boolean; data?: T; error?: { code: string; message: string } } | null = null;
  try {
    body = await res.json();
  } catch {
    // not JSON (a proxy error page, say)
  }
  if (!res.ok || !body?.success) {
    throw new ApiError(
      res.status,
      body?.error?.code ?? 'UNKNOWN',
      body?.error?.message ?? 'Something went wrong. Please try again.',
    );
  }
  return body.data as T;
}
async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const isForm = body instanceof FormData;
  let res: Response;
  try {
    res = await fetch(BASE + path, {
      method,
      credentials: 'same-origin',
      headers: body !== undefined && !isForm ? { 'Content-Type': 'application/json' } : undefined,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
      signal: AbortSignal.timeout(isForm ? 60_000 : 15_000),
    });
  } catch {
    throw new ApiError(0, 'NETWORK', 'Cannot reach the server. Check your connection and try again.');
  }
  return unwrap<T>(res);
}
export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, body),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
  delete: <T>(path: string) => request<T>('DELETE', path),
};
export const PAGE_SIZES = [10, 20, 50];
export function parsePaging(sp: { page?: string; page_size?: string }): Paging {
  const size = parseInt(sp.page_size ?? '', 10);
  return {
    page: Math.max(1, parseInt(sp.page ?? '', 10) || 1),
    pageSize: PAGE_SIZES.includes(size) ? size : 20,
  };
}
export const pageQuery = (p: Paging) => `page=${p.page}&page_size=${p.pageSize}`;
