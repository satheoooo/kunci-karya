/** Join truthy class names. Deps-free replacement for clsx+tailwind-merge. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** Format integer IDR, e.g. 2500000 -> "Rp2.500.000" (Figma tak pakai spasi setelah Rp). */
export function formatIDR(amount: number): string {
  return "Rp" + new Intl.NumberFormat("id-ID").format(amount);
}

/** Bulan+tahun realtime, e.g. "DESEMBER 2026" (untuk label periode dashboard). */
export function currentMonthYear(): string {
  return new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" })
    .format(new Date())
    .toUpperCase();
}

/** Tanggal panjang Indonesia, mis. "6 Desember 2026". */
export function formatDateID(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(date);
}

/** Nomor invoice sederhana dari id proyek + bulan berjalan: INV/2026/12/0001. */
export function invoiceNumber(id: string): string {
  const now = new Date();
  const seq = (id.replace(/\D/g, "") || "1").padStart(4, "0");
  return `INV/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${seq}`;
}

/** Sapaan sesuai jam lokal, mis. "Selamat pagi". */
export function greetingID(date: Date = new Date()): string {
  const h = date.getHours();
  if (h < 11) return "Selamat pagi";
  if (h < 15) return "Selamat siang";
  if (h < 19) return "Selamat sore";
  return "Selamat malam";
}

/** Ukuran file ramah dibaca: 1234 → "1,2 KB". Tanpa nilai → "-". */
export function formatBytes(bytes?: number): string {
  if (bytes === undefined || Number.isNaN(bytes)) return "-";
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let v = bytes / 1024;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v.toLocaleString("id-ID", { maximumFractionDigits: 1 })} ${units[i]}`;
}

/** URL portal klien mengikuti origin tempat app berjalan (lokal maupun produksi). */
export function portalUrl(slug: string): string {
  return `${window.location.origin}/p/${slug}`;
}
