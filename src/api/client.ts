import { env } from '@/config/env';
import { fetchWithTimeout } from '@/lib/fetchWithTimeout';
import { useAuthStore } from '@/store/auth';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly body?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type Method = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

interface RequestOptions {
  method?: Method;
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined>;
  signal?: AbortSignal;
}

function buildUrl(path: string, query?: RequestOptions['query']): string {
  // Бэкендийн өөрийн endpoint-ууд Supabase Edge Functions дээр байна гэж үзэв.
  const url = new URL(path.replace(/^\//, ''), `${env.supabaseUrl}/functions/v1/`);
  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value !== undefined) url.searchParams.set(key, String(value));
  });
  return url.toString();
}

/** Бүх API дуудлагын нэгдсэн fetch. Токеныг auth store-оос авна. */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const token = useAuthStore.getState().session?.accessToken;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (env.supabaseAnonKey) headers.apikey = env.supabaseAnonKey;
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetchWithTimeout(buildUrl(path, options.query), {
    method: options.method ?? 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    signal: options.signal,
  });

  const text = await response.text();
  const data: unknown = text ? JSON.parse(text) : undefined;

  if (!response.ok) {
    if (response.status === 401) useAuthStore.getState().signOut();
    throw new ApiError(`HTTP ${response.status}`, response.status, data);
  }
  return data as T;
}
