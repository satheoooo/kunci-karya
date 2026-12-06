import { useSyncExternalStore } from "react";
import type { Project } from "../types";

/** ponytail: data mock — pindah ke API Laravel Rust saat backend jalan. */
const seed: Project[] = [
  { id: "p1", name: "Brand Identity — Kopi Senja", category: "Identitas visual", files: 12, price: 2_500_000, status: "terkunci", slug: "koleksi-raya", client: "Rina — Nara Studio" },
  { id: "p2", name: "Foto Produk — Studio Nara", category: "Fotografi produk", files: 24, price: 750_000, status: "terkunci", slug: "studio-nara", client: "Sari — Kopi Senja" },
  { id: "p3", name: "Video Reels Campaign — Lokal.id", category: "Video kampanye", files: 3, price: 1_800_000, status: "lunas", slug: "lokal-id", client: "Dewi — Lokal.id" },
];

/**
 * Store proyek reaktif (in-memory) + useSyncExternalStore hook.
 * ponytail: state di memori — pindah ke API Laravel Rust + React Query saat backend jalan.
 * API tetap sama bentuknya, jadi halaman tak perlu diubah.
 */
let projects: Project[] = [...seed];
const listeners = new Set<() => void>();

function emit() {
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
export function addProject(input: Omit<Project, "id" | "slug">): Project {
  const p: Project = { ...input, id: nextId(), slug: `${slugify(input.name)}-${nextId().replace("p", "")}` };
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
  projects = projects.filter((p) => p.id !== id);
  emit();
}

export const statusLabel = { terkunci: "Terkunci", lunas: "Lunas" } as const;

/** Metadata mock portal klien (dipakai client-portal, checkout, success). */
export const portalDemo = {
  name: "Foto Katalog — Koleksi Raya",
  worker: "Nara Studio",
  price: 3_500_000,
  files: [
    "Koleksi-Raya_01.jpg",
    "Koleksi-Raya_02.jpg",
    "Koleksi-Raya_03.jpg",
    "Koleksi-Raya_04.jpg",
    "Koleksi-Raya_05.jpg",
    "Koleksi-Raya_06.jpg",
    "Koleksi-Raya_07.jpg",
    "Koleksi-Raya_08.jpg",
    "Koleksi-Raya_09.jpg",
    "Koleksi-Raya_10.jpg",
    "Koleksi-Raya_11.jpg",
    "Koleksi-Raya_12.jpg",
  ],
  filesLocked: 0,
};
