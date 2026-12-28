import { useSyncExternalStore } from "react";
import type { PortalInfo, Project } from "../types";

/** Nama pekerja (pemilik akun) — sampai backend punya tabel akun. */
export const workerName = "Dimas Prakoso";
export const workerAvatar = "/avatar-reza.jpg";

/** ponytail: data mock — pindah ke API Laravel Rust saat backend jalan. */
const seed: Project[] = [
  { id: "p1", name: "Brand Identity — Kopi Senja", category: "Identitas visual", files: 12, price: 2_500_000, status: "terkunci", slug: "koleksi-raya", client: "Rina — Nara Studio" },
  { id: "p2", name: "Foto Produk — Studio Nara", category: "Fotografi produk", files: 24, price: 750_000, status: "terkunci", slug: "studio-nara", client: "Sari — Kopi Senja" },
  { id: "p3", name: "Video Reels Campaign — Lokal.id", category: "Video kampanye", files: 3, price: 1_800_000, status: "lunas", slug: "lokal-id", client: "Dewi — Lokal.id" },
];

/**
 * Store proyek reaktif + useSyncExternalStore hook.
 * ponytail: persist ke localStorage (state in-memory reset saat full page load,
 * mis. saat client membuka link portal di tab baru) — pindah ke API Laravel Rust
 * + React Query saat backend jalan. API tetap sama bentuknya, jadi halaman tak perlu diubah.
 */
const STORAGE_KEY = "kk_projects_v1";
let workspaceKey = STORAGE_KEY;

function load(key: string): Project[] {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as Project[];
  } catch {
    // Data korup — mulai dari seed.
  }
  return key === STORAGE_KEY ? [...seed] : [];
}

export function selectWorkspace(userId: number) {
  const key = `${STORAGE_KEY}:${userId}`;
  if (workspaceKey === key) return;
  workspaceKey = key;
  projects = load(key);
}

let projects: Project[] = load(workspaceKey);
const listeners = new Set<() => void>();

function emit() {
  try {
    localStorage.setItem(workspaceKey, JSON.stringify(projects));
  } catch {
    // private mode / kuota penuh — tetap jalan in-memory.
  }
  listeners.forEach((l) => l());
}

export function subscribeProjects(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function getProjectsSnapshot(): Project[] {
  return projects;
}

export function useProjects(): Project[] {
  return useSyncExternalStore(subscribeProjects, getProjectsSnapshot);
}

/** Thumbnail preview per slug portal (gambar yang diunggah pekerja). */
const PREVIEW_KEY = "kk_previews_v1";

function loadPreviews(): Record<string, string[]> {
  try {
    return JSON.parse(localStorage.getItem(PREVIEW_KEY) ?? "{}") as Record<string, string[]>;
  } catch {
    return {};
  }
}

let previews: Record<string, string[]> = {};

export function getPreviews(slug: string): string[] {
  return previews[slug] ?? [];
}

function previewKey(slug: string) {
  return `/__kk_previews/${encodeURIComponent(slug)}`;
}

export async function loadProjectPreviews(slug: string) {
  try {
    if (localStorage.getItem(previewKey(slug)) === "local") {
      previews[slug] = loadPreviews()[slug] ?? [];
      return previews[slug];
    }
    const cached = await (await caches.open(PREVIEW_KEY)).match(previewKey(slug));
    if (cached) previews[slug] = await cached.json();
  } catch {
    // Cache Storage bisa dibatasi oleh browser.
  }
  return previews[slug] ??= loadPreviews()[slug] ?? [];
}

export async function savePreviews(slug: string, thumbs: string[]) {
  if (!thumbs.length) return;
  try {
    const cache = await caches.open(PREVIEW_KEY);
    await cache.put(previewKey(slug), new Response(JSON.stringify(thumbs)));
    localStorage.removeItem(previewKey(slug));
  } catch {
    try {
      localStorage.setItem(PREVIEW_KEY, JSON.stringify({ ...loadPreviews(), [slug]: thumbs }));
      localStorage.setItem(previewKey(slug), "local");
    } catch {
      throw new Error("Penyimpanan preview penuh atau tidak tersedia.");
    }
  }
  previews = { ...previews, [slug]: thumbs };
}

export function getProject(id: string): Project | undefined {
  return projects.find((p) => p.id === id);
}

function slugify(s: string): string {
  return (
    s
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-") || "proyek"
  );
}

function nextId(): string {
  const max = projects.reduce((m, p) => Math.max(m, Number(p.id.replace(/\D/g, "")) || 0), 0);
  return `p${max + 1}`;
}

/** Tambah proyek baru (dari form Buat Proyek) → dashboard ikut bertambah. */
export async function addProject(input: Omit<Project, "id" | "slug">, thumbs: string[]): Promise<Project> {
  const slug = `${slugify(input.name)}-${crypto.randomUUID()}`;
  const owner = workspaceKey;
  await savePreviews(slug, thumbs);
  if (owner !== workspaceKey) throw new Error("Akun berubah.");
  localStorage.setItem(`kk_portal:${slug}`, owner);
  const p: Project = { ...input, id: nextId(), slug };
  projects = [p, ...projects];
  emit();
  return p;
}

/** Perbarui detail proyek (dari halaman Edit). */
export function updateProject(id: string, patch: Partial<Omit<Project, "id">>): Project | undefined {
  let updated: Project | undefined;
  projects = projects.map((p) => {
    if (p.id !== id) return p;
    updated = { ...p, ...patch };
    return updated;
  });
  if (updated) emit();
  return updated;
}

/** Hapus proyek (dari halaman Hapus) → hilang dari dashboard. */
export function deleteProject(id: string) {
  const project = getProject(id);
  if (project) localStorage.removeItem(`kk_portal:${project.slug}`);
  projects = projects.filter((p) => p.id !== id);
  emit();
}

// shortcut: indeks token hanya untuk portal demo sampai proyek beralih ke API.
function portalKey(slug: string) {
  try {
    const key = localStorage.getItem(`kk_portal:${slug}`);
    if (key?.startsWith(STORAGE_KEY + ":")) return key;
  } catch {
    return workspaceKey;
  }
  return STORAGE_KEY;
}

/** Tandai proyek lunas (simulasi webhook gateway di prototype). */
export function markPaid(slug: string) {
  const key = portalKey(slug);
  const entries = key === workspaceKey ? projects : load(key);
  const project = entries.find(p => p.slug === slug);
  if (!project) return;
  project.status = "lunas";
  if (key === workspaceKey) {
    projects = [...entries];
    emit();
  } else {
    localStorage.setItem(key, JSON.stringify(entries));
  }
}

export const statusLabel = { terkunci: "Terkunci", lunas: "Lunas" } as const;

/** Nama file digenerate dari slug — ganti dari API saat backend jalan. */
function fileNames(slug: string, count: number): string[] {
  return Array.from({ length: count }, (_, i) => `${slug}-${String(i + 1).padStart(2, "0")}.jpg`);
}

export function getFileNames(slug: string, count: number): string[] {
  return projects.find(p => p.slug === slug)?.fileNames ?? fileNames(slug, count);
}

/** Ukuran byte satu file: dari panjang dataURL preview yang tersimpan (nyata). */
export function getFileSize(slug: string, index: number): number | undefined {
  const data = getPreviews(slug)[index];
  if (!data) return undefined;
  const comma = data.indexOf(",");
  if (comma < 0) return undefined;
  const b64 = data.slice(comma + 1);
  // base64 → byte, abaikan padding '='
  const pad = (b64.match(/=+$/) ?? [""])[0].length;
  return Math.floor((b64.length * 3) / 4) - pad;
}

/**
 * Data portal klien untuk `/p/:slug`. Diturunkan dari proyek yang sama seperti
 * dashboard — jadi link yang dibagikan pekerja menampilkan proyeknya sendiri.
 * ponytail: nama file dari slug — ganti dari API saat backend jalan.
 */
export function getPortal(slug: string): PortalInfo | undefined {
  const key = portalKey(slug);
  const entries = key === workspaceKey ? projects : load(key);
  const p = entries.find((x) => x.slug === slug);
  if (!p) return undefined;
  return {
    slug: p.slug,
    watermark: p.watermark,
    name: p.name,
    worker: p.worker ?? workerName,
    client: p.client,
    price: p.price,
    files: p.fileNames ?? fileNames(p.slug, p.files),
    paid: p.status === "lunas",
  };
}
