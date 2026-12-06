import type { ComponentProps } from "react";
import { cn } from "../lib/utils";

/**
 * Variant tombol sesuai Design System Figma:
 * - `lime`   : CTA utama (`#C8F135` + ink) — "Buat Proyek Baru"
 * - `ink`    : tombol gelap (`#111111` + putih) — "Simpan Perubahan"
 * - `outline`: putih + border tipis — aksi sekunder ("Lihat Detail")
 */
type Variant = "lime" | "ink" | "outline";
/** `sm` = 36px, `md` = 46px (header/section), `lg` = 52px (hero/CTA besar). */
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  lime: "bg-accent-lime text-ink hover:brightness-95",
  ink: "bg-ink text-white hover:bg-ink/90",
  outline: "border border-border bg-canvas text-ink hover:bg-surface",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-[13px]",
  md: "h-[46px] px-6 text-sm",
  lg: "h-[52px] px-7 text-[15px]",
};

const base =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-pill font-semibold whitespace-nowrap [transition:transform_160ms_var(--ease-out)] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50";

export interface ButtonProps extends ComponentProps<"button"> {
  variant?: Variant;
  size?: Size;
}

/** Tombol pill brand. Default `type="button"` agar tak submit tak sengaja. */
export function Button({ variant = "ink", size = "md", className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={cn(base, variants[variant], sizes[size], className)} {...props} />;
}

/** Class tombol untuk `<Link>`/`<a>` navigation (React Router). */
export function buttonClasses(variant: Variant = "ink", size: Size = "md"): string {
  return cn(base, variants[variant], sizes[size]);
}
