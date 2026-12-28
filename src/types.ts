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

export interface PortalInfo {
  slug: string;
  name: string;
  worker?: string;
  client: string;
  price: number;
  paid: boolean;
  demo: boolean;
  watermark?: boolean;
  invoice?: { number: string; paid_at: string | null };
  files: { name: string; size?: number; preview_url?: string; download_url?: string | null }[];
}
