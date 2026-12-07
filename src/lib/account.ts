/** Paket akun pekerja. ponytail: satu akun demo di memori; ganti dari API saat backend jalan. */
export type Plan = "free" | "pro";

export const plan: Plan = "pro";

/** Fee platform: 5% untuk Free, 0% untuk Pro. */
export const feeRate = plan === "pro" ? 0 : 0.05;

export const feePercent = Math.round(feeRate * 100);

export const planLabel = plan === "pro" ? "Pro" : "Free";

/** Potongan platform dari nominal proyek (dibulatkan ke rupiah). */
export function platformFee(amount: number): number {
  return Math.round(amount * feeRate);
}

/** Pendapatan bersih yang dicairkan ke rekening pekerja. */
export function netPayout(amount: number): number {
  return amount - platformFee(amount);
}
