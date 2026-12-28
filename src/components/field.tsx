import type { ComponentProps } from "react";
import { cn } from "../lib/utils";

export interface FieldProps extends ComponentProps<"input"> {
  /** Label kecil di atas field (12px, ink). Wajib untuk aksesibilitas. */
  label: string;
  id: string;
  /** Teks bantuan/error di bawah field. */
  hint?: string;
  /** Tampilkan nilai besar & tebal (untuk nominal). */
  emphasized?: boolean;
}

/**
 * Field dengan label di atas + input radius 20px (Figma: field 56px, label 12px).
 * Label selalu terhubung via `htmlFor`.
 */
export function Field({ label, id, hint, emphasized, className, ...props }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-medium text-ink">
        {label}
      </label>
      <input
        id={id}
        name={id}
        aria-describedby={hint ? id + "-hint" : undefined}
        className={cn(
          "w-full rounded-lg border border-border bg-canvas px-4 text-ink placeholder:text-muted focus-visible:border-ink",
          emphasized ? "h-14 text-2xl font-bold" : "h-14 text-base",
          className,
        )}
        {...props}
      />
      {hint ? <p id={id + "-hint"} className="text-sm text-muted">{hint}</p> : null}
    </div>
  );
}
