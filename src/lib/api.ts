import type { PortalInfo, ProjectStatus } from "../types";
import { getFileSize, getPortal, loadProjectPreviews } from "./mock";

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

interface PortalResponse {
  project: { name: string; client_name: string | null; worker_name?: string; price: number; status: ProjectStatus };
  invoice: { number: string; paid_at: string | null; amount: number; status: string } | null;
  files: PortalInfo["files"];
}

export async function loadPortal(token: string, signal: AbortSignal): Promise<PortalInfo> {
  // Token server tidak boleh jatuh ke data demo saat API gagal.
  if (!/^[a-zA-Z0-9]{32}$/.test(token)) {
    const local = getPortal(token);
    if (!local) throw new ApiError(404, "Portal tidak ditemukan.");
    const previews = await loadProjectPreviews(token);
    return {
      ...local, demo: true, paid: false,
      files: local.files.map((name, i) => ({ name, size: getFileSize(token, i), preview_url: previews[i] })),
    };
  }

  const { project, invoice, files } = await api<PortalResponse>(`/p/${token}`, { signal });
  if (!Array.isArray(files) || !project.name || !["terkunci", "lunas"].includes(project.status)
    || !Number.isSafeInteger(project.price) || project.price <= 0
    || !invoice || invoice.amount !== project.price || (project.status === "lunas") !== (invoice.status === "lunas")) {
    throw new Error("Data portal belum lengkap.");
  }
  return {
    name: project.name, worker: project.worker_name, client: project.client_name ?? "Klien",
    price: project.price, paid: project.status === "lunas", demo: false, slug: token, invoice, files,
  };
}

export async function openCheckout(token: string) {
  const { redirect_url } = await api<{ redirect_url: string }>(`/p/${token}/bayar`, { method: "POST" });
  const url = new URL(redirect_url);
  if (!["https://app.sandbox.midtrans.com", "https://app.midtrans.com"].includes(url.origin)) {
    throw new Error("Alamat pembayaran tidak valid.");
  }
  window.location.assign(url.href);
}
