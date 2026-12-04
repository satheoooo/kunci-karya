/** Status proyek di sisi pekerja. */
export type ProjectStatus = "terkunci" | "revisi" | "lunas";

/** Satu baris proyek pada dashboard (mock; nanti dari API). */
export interface Project {
  id: string;
  name: string;
  category: string;
  files: number;
  price: number;
  status: ProjectStatus;
  /** Slug portal publik `/p/{slug}` — hanya pekerja yang memegang link ini. */
  slug: string;
}
