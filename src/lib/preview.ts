/** Preview lokal dengan sisi terpanjang maksimal 1920 piksel. */
export function fileToThumbnail(file: File): Promise<string | null> {
  if (!file.type.startsWith("image/")) return Promise.resolve(null);
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement("canvas");
        const scale = Math.min(1920 / Math.max(img.width, img.height), 1);
        c.width = Math.max(1, Math.round(img.width * scale));
        c.height = Math.max(1, Math.round(img.height * scale));
        const ctx = c.getContext("2d");
        if (!ctx) throw new Error("no 2d");
        ctx.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/jpeg", 0.94));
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

/** Simpan maksimal 6 thumbnail per proyek . */
export const MAX_PREVIEWS = 6;

export async function filesToPreviews(files: File[]): Promise<string[]> {
  const out: string[] = [];
  for (const f of files.slice(0, MAX_PREVIEWS)) {
    const t = await fileToThumbnail(f);
    out.push(t ?? "");
  }
  return out;
}
