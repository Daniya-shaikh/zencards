// Everything the website says to the Express server goes through this file.
// The login session is a cookie that the browser sends by itself, so no token is handled here.

export type ColumnId = 'todo' | 'doing' | 'done';

export interface CardInput {
  title: string;
  description: string;
  column: ColumnId;
  important: boolean;
  dueDate: string | null; // "2026-12-24" or null
}

export interface AuthUser {
  id: number;
  email: string;
  name: string;
}

export interface ApiCard extends CardInput {
  id: number;
  createdAt: string;
  updatedAt: string;
}

// An error from the server, with the list of problems it found (if any).
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public details: string[] = [],
  ) {
    super(message);
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, { headers: { 'Content-Type': 'application/json' }, ...options });
  } catch {
    throw new ApiError('Cannot reach the server. Is it running on port 3000?', 0);
  }
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(data?.error ?? `Request failed (${res.status}).`, res.status, data?.details ?? []);
  }
  return data as T;
}

export const api = {
  me: async () => (await request<{ user: AuthUser | null }>('/auth/me')).user,
  register: async (email: string, name: string, password: string) =>
    (await request<{ user: AuthUser }>('/auth/register', { method: 'POST', body: JSON.stringify({ email, name, password }) })).user,
  login: async (email: string, password: string) =>
    (await request<{ user: AuthUser }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })).user,
  logout: () => request<void>('/auth/logout', { method: 'POST' }),

  list: () => request<ApiCard[]>('/cards'),
  create: (input: CardInput) => request<ApiCard>('/cards', { method: 'POST', body: JSON.stringify(input) }),
  update: (id: number, input: CardInput) =>
    request<ApiCard>(`/cards/${id}`, { method: 'PUT', body: JSON.stringify(input) }),
  remove: (id: number) => request<void>(`/cards/${id}`, { method: 'DELETE' }),
};
