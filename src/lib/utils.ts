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
