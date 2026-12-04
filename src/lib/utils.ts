/** Join truthy class names. Deps-free replacement for clsx+tailwind-merge. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** Format integer IDR, e.g. 2500000 -> "Rp2.500.000" (Figma tak pakai spasi setelah Rp). */
export function formatIDR(amount: number): string {
  return "Rp" + new Intl.NumberFormat("id-ID").format(amount);
}
