export interface User {
  id: number;
  name: string;
  email: string;
  google_connected: boolean;
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body) headers.set("Content-Type", "application/json");
  const csrfCookie = document.cookie.split("; ").find(value => value.startsWith("XSRF-TOKEN="));
  if (csrfCookie) headers.set("X-XSRF-TOKEN", decodeURIComponent(csrfCookie.slice(11)));
  const response = await fetch(`/api${path}`, { ...init, headers, credentials: "include", cache: "no-store" });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(response.status, "Permintaan gagal. Coba lagi.");
  }
  if (data === null) throw new Error("Respons API tidak valid.");
  return data as T;
}

export async function currentUser(signal: AbortSignal) {
  const user = await api<User>("/auth/me", { signal });
  if (!Number.isSafeInteger(user.id) || user.id <= 0 || !user.email || !user.name) {
    throw new Error("Data akun tidak lengkap.");
  }
  return user;
}

export async function signIn(email: string, password: string, name?: string) {
  await api("/health");
  return api<{ user: User }>(name === undefined ? "/auth/login" : "/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password, name }),
  });
}
