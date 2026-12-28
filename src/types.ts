/** Status proyek di sisi pekerja. */
export type ProjectStatus = "terkunci" | "lunas";

/** Satu baris proyek pada dashboard (mock; nanti dari API). */
export interface Project {
  worker?: string;
  fileNames?: string[];
  watermark?: boolean;
  id: string;
  name: string;
  category: string;
  files: number;
  price: number;
  status: ProjectStatus;
  /** Slug portal publik `/p/{slug}` — hanya pekerja yang memegang link ini. */
  slug: string;
  /** Nama client (mock; nanti relasi ke tabel clients). */
  client: string;
}

/** Data yang dibutuhkan portal klien (diturunkan dari proyek atau demo). */
export interface PortalInfo {
  watermark?: boolean;
  slug: string;
  name: string;
  worker: string;
  client: string;
  price: number;
  files: string[];
  /** Sudah dilunasi client? Portal terkunci sampai ini true. */
  paid: boolean;
}
