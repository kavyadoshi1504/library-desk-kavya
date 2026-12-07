import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { ApiError, unwrap } from './api';
const BASE = `${process.env.API_URL ?? 'http://localhost:3001'}/api/v1`;
export async function serverFetch<T>(path: string): Promise<T> {
  try {
    const res = await fetch(BASE + path, {
      headers: { cookie: cookies().toString() },
      cache: 'no-store',
      signal: AbortSignal.timeout(5_000),
    });
    return await unwrap<T>(res);
  } catch (e) {
    if (e instanceof ApiError) {
      if (e.status === 401) redirect('/login');
      if (e.status === 403) redirect('/books');
      if (e.status === 404) notFound();
    }
    throw e;
  }
}
