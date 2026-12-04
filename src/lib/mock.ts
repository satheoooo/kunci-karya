import type { Project } from "../types";

/** ponytail: data mock — pindah ke API Laravel Rust saat backend jalan. */
export const projects: Project[] = [
  { id: "p1", name: "Brand Identity — Kopi Senja", category: "Identitas visual", files: 12, price: 2_500_000, status: "terkunci", slug: "koleksi-raya", client: "Rina — Nara Studio" },
  { id: "p2", name: "Foto Produk — Studio Nara", category: "Fotografi produk", files: 24, price: 750_000, status: "terkunci", slug: "studio-nara", client: "Sari — Kopi Senja" },
  { id: "p3", name: "Video Reels Campaign — Lokal.id", category: "Video kampanye", files: 3, price: 1_800_000, status: "lunas", slug: "lokal-id", client: "Dewi — Lokal.id" },
];

export function getProject(id: string): Project | undefined {
  return projects.find((p) => p.id === id);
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
