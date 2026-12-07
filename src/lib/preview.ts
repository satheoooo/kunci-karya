/**
 * Thumbnail preview dari file yang dipilih pekerja.
 * ponytail: gambar dikecilkan (480×320, q0.6) karena localStorage cuma ~5MB
 * dan file asli belum diunggah ke R2. Saat backend jalan, preview dibuat
 * server-side dari file HD ber-watermark (signed URL).
 */
export function fileToThumbnail(file: File): Promise<string | null> {
  if (!file.type.startsWith("image/")) return Promise.resolve(null);
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement("canvas");
        const scale = Math.min(480 / img.width, 320 / img.height, 1);
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        const ctx = c.getContext("2d");
        if (!ctx) throw new Error("no 2d");
        ctx.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/jpeg", 0.6));
      } catch {
        resolve(null);
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}

/** Simpan maksimal 6 thumbnail per proyek supaya kuota localStorage aman. */
export const MAX_PREVIEWS = 6;

export async function filesToPreviews(files: File[]): Promise<string[]> {
  const out: string[] = [];
  for (const f of files.slice(0, MAX_PREVIEWS)) {
    const t = await fileToThumbnail(f);
    if (t) out.push(t);
  }
  return out;
}
