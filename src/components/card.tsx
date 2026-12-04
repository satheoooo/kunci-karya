import type { ComponentProps } from "react";
import { cn } from "../lib/utils";

/** Card putih radius 16px + border tipis (dipakai list, form, invoice). */
export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("rounded-card border border-border bg-canvas", className)} {...props} />;
}

/** Panel abu `#F7F7F5` radius 20 (ringkasan, ringkasan proyek, CTA pembayaran). */
export function Panel({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("rounded-lg bg-surface p-8", className)} {...props} />;
}
