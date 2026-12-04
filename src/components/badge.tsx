import type { ComponentProps } from "react";
import { cn } from "../lib/utils";

/**
 * Badge status pill. Figma: pad 7px/13px, 11px 600 uppercase.
 * - `locked` / `revisi`: kuning `#FEF3C7` + `#92400E`
 * - `paid`  : hijau `#DCFCE7` + `#166534` (lunas)
 * - `pro`   : lime `#C8F135` + ink (paket aktif)
 * - `neutral`: abu `#F7F7F5` + ink (mis. "TERKUNCI · MENUNGGU PELUNASAN")
 */
export type BadgeTone = "locked" | "revisi" | "paid" | "pro" | "neutral";

const tones: Record<BadgeTone, string> = {
  locked: "bg-status-locked text-status-locked-ink",
  revisi: "bg-status-locked text-status-locked-ink",
  paid: "bg-status-paid text-status-paid-ink",
  pro: "bg-accent-lime text-ink",
  neutral: "bg-surface text-ink",
};

export interface BadgeProps extends ComponentProps<"span"> {
  tone?: BadgeTone;
}

export function Badge({ tone = "neutral", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center self-start rounded-pill px-[13px] py-[7px] text-[11px] font-semibold uppercase leading-none tracking-[0.02em]",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
