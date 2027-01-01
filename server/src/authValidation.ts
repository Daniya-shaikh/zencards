export interface RegisterInput {
  email: string;
  name: string;
  password: string;
}
export interface LoginInput {
  email: string;
  password: string;
}
type Result<T> = { ok: true; value: T } | { ok: false; errors: string[] };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const MIN_PASSWORD = 10;
export const MAX_PASSWORD = 128; // a cap, so nobody can make the server hash a giant string

function asObject(body: unknown): Record<string, unknown> | null {
  return typeof body === 'object' && body !== null && !Array.isArray(body) ? (body as Record<string, unknown>) : null;
}

function readEmail(data: Record<string, unknown>, errors: string[]): string {
  const raw = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
  if (raw === '' || raw.length > 254 || !EMAIL_PATTERN.test(raw)) {
    errors.push('Please enter a valid email address.');
    return '';
  }
  return raw;
}

export function parseRegister(body: unknown): Result<RegisterInput> {
  const data = asObject(body);
  if (!data) return { ok: false, errors: ['Request body must be a JSON object.'] };
  const errors: string[] = [];
  const email = readEmail(data, errors);

  let name = '';
  if (data.name !== undefined && data.name !== null && data.name !== '') {
    if (typeof data.name !== 'string' || data.name.trim().length > 100) errors.push('Name must be 100 characters or fewer.');
    else name = data.name.trim();
  }

  let password = '';
  if (typeof data.password !== 'string' || data.password.length < MIN_PASSWORD) {
    errors.push(`Password must be at least ${MIN_PASSWORD} characters.`);
  } else if (data.password.length > MAX_PASSWORD) {
    errors.push(`Password must be ${MAX_PASSWORD} characters or fewer.`);
  } else {
    password = data.password;
  }
  return errors.length > 0 ? { ok: false, errors } : { ok: true, value: { email, name, password } };
}

export function parseLogin(body: unknown): Result<LoginInput> {
  const data = asObject(body);
  if (!data) return { ok: false, errors: ['Request body must be a JSON object.'] };
  const errors: string[] = [];
  const email = readEmail(data, errors);
  const password = typeof data.password === 'string' ? data.password : '';
  if (password === '' || password.length > MAX_PASSWORD) errors.push('Please enter your password.');
  return errors.length > 0 ? { ok: false, errors } : { ok: true, value: { email, password } };
}
