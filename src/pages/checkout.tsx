import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Badge } from "../components/badge";
import { Button } from "../components/button";
import { cn, formatIDR } from "../lib/utils";
import { portalDemo } from "../lib/mock";

type Method = "qris" | "va";

const vaNumber = "8808 0812 3456 7890";

/** Halaman 04 Figma — pembayaran QRIS / Virtual Account. */
export default function Checkout() {
  const { token = "" } = useParams();
  const navigate = useNavigate();
  const [method, setMethod] = useState<Method>("qris");
  const [copied, setCopied] = useState(false);

  async function copyVA() {
    try {
      await navigator.clipboard.writeText(vaNumber.replace(/\s/g, ""));
    } catch {
      // Clipboard ditolak — abaikan.
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="mx-auto flex max-w-[900px] flex-col gap-8">
      <div className="flex flex-col gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">PEMBAYARAN · AMAN</p>
        <h1 className="text-[40px] font-bold leading-[1.05] tracking-[-0.03em]">Selesaikan pelunasan</h1>
        <p className="text-[15px] text-muted">
          {portalDemo.name} · {formatIDR(portalDemo.price)}
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-6">
          {/* Pilih metode */}
          <div className="flex flex-col gap-3">
            <p className="text-xs font-medium">Metode pembayaran</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  { key: "qris", label: "QRIS", desc: "Semua e-wallet & mobile banking" },
                  { key: "va", label: "Virtual Account", desc: "Transfer bank, verifikasi otomatis" },
                ] as const
              ).map((m) => (
                <label
                  key={m.key}
                  className={cn(
                    "flex cursor-pointer flex-col gap-1 rounded-card border p-5 transition",
                    method === m.key ? "border-ink bg-canvas" : "border-border bg-canvas hover:bg-surface",
                  )}
                >
                  <span className="flex items-center gap-2 font-semibold">
                    <input
                      type="radio"
                      name="metode"
                      value={m.key}
                      checked={method === m.key}
                      onChange={() => setMethod(m.key)}
                      className="accent-[#111111]"
                    />
                    {m.label}
                  </span>
                  <span className="text-xs text-muted">{m.desc}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Detail metode */}
          <div className="flex flex-col items-center gap-4 rounded-lg bg-surface p-8">
            {method === "qris" ? (
              <>
                <div aria-hidden="true" className="size-52 bg-canvas p-4">
                  <div className="size-full opacity-90 [background-image:repeating-linear-gradient(90deg,#111_0_8px,transparent_8px_16px),repeating-linear-gradient(#111_0_8px,transparent_8px_16px)] [background-size:16px_16px]" />
                </div>
                <p className="text-sm text-muted">Scan pakai aplikasi pembayaran apa pun.</p>
              </>
            ) : (
              <>
                <p className="text-xs font-medium text-muted">Nomor Virtual Account</p>
                <p className="text-[28px] font-bold tracking-wider">{vaNumber}</p>
                <Button variant="outline" size="sm" onClick={copyVA}>
                  {copied ? "Tersalin!" : "Salin Nomor"}
                </Button>
                <p className="text-xs text-muted">a.n. KunciKarya · BCA Virtual Account</p>
              </>
            )}
          </div>
        </div>

        {/* Ringkasan */}
        <aside className="flex flex-col gap-4 self-start rounded-lg bg-surface p-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">RINGKASAN</p>
          <div className="flex justify-between text-sm">
            <span className="text-muted">Pelunasan</span>
            <span className="font-medium">{formatIDR(portalDemo.price)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted">Jumlah file</span>
            <span className="font-medium">{portalDemo.files.length + portalDemo.filesLocked} file</span>
          </div>
          <hr className="border-border" />
          <div className="flex items-baseline justify-between">
            <span className="font-semibold">Total</span>
            <span className="text-2xl font-bold">{formatIDR(portalDemo.price)}</span>
          </div>
          <Badge tone="locked">Menunggu pembayaran</Badge>
          <Button variant="ink" size="lg" className="w-full" onClick={() => navigate(`/p/${token}/sukses`)}>
            Saya Sudah Bayar
          </Button>
          {/* ponytail: tombol simulasi — versi asli membuka status dari webhook gateway. */}
          <p className="text-[11px] text-muted">File HD terbuka otomatis begitu pembayaran terverifikasi.</p>
        </aside>
      </div>
    </div>
  );
}
