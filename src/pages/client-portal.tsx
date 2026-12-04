import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Badge } from "../components/badge";
import { buttonClasses } from "../components/button";
import { PreviewImage } from "../components/preview-image";
import { portalDemo } from "../lib/mock";

export default function ClientPortal() {
  const { token = "" } = useParams();
  const [active, setActive] = useState(0);

  return (
    <div className="flex flex-col gap-8">
      {/* Judul */}
      <div className="flex flex-col gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">PORTAL PRIVAT · TANPA AKUN</p>
        <h1 className="max-w-[820px] text-[44px] font-bold leading-[1.05] tracking-[-0.03em]">{portalDemo.name}</h1>
        <p className="text-[15px] text-muted">
          Karya dari <strong className="font-semibold text-ink">{portalDemo.worker}</strong> · preview ter-watermark, file
          HD terbuka setelah pelunasan.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_420px]">
        {/* Preview + thumbnail */}
        <div className="flex flex-col gap-4">
          <div className="relative overflow-hidden rounded-card border border-border bg-surface">
            <PreviewImage seed={`karya-${active}`} className="aspect-[3/2] w-full" />
            <span className="absolute left-4 top-4">
              <Badge tone="locked">File HD Terkunci</Badge>
            </span>
            <p className="absolute bottom-4 right-4 rounded-pill bg-canvas/90 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.06em]">
              PREVIEW · BUKAN FILE ASLI
            </p>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {[0, 1, 2].map((i) => (
              <button
                key={i}
                type="button"
                onClick={() => setActive(i)}
                aria-pressed={active === i}
                aria-label={`Preview ${i + 1}`}
                className={
                  "overflow-hidden rounded-card border transition " +
                  (active === i ? "border-ink" : "border-border opacity-70 hover:opacity-100")
                }
              >
                <PreviewImage seed={`karya-${i}`} className="aspect-[4/3] w-full" />
              </button>
            ))}
          </div>
        </div>

        {/* Ringkasan + CTA */}
        <aside className="flex flex-col gap-5 self-start rounded-lg bg-surface p-8">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">PELUNASAN</p>
            <Badge tone="locked">Terkunci</Badge>
          </div>
          <div>
            <p className="text-[32px] font-bold tracking-[-0.02em]">Rp3.500.000</p>
            <p className="text-sm text-muted">Belum dibayar · tidak ada potongan tersembunyi</p>
          </div>
          <hr className="border-border" />
          <ul className="flex flex-col gap-2 text-sm">
            {portalDemo.files.map((f) => (
              <li key={f} className="flex items-center justify-between gap-3">
                <span className="truncate">{f}</span>
                <span className="text-xs text-muted">HQ</span>
              </li>
            ))}
            <li className="flex items-center justify-between gap-3 text-muted">
              <span>+ {portalDemo.filesLocked} file lain</span>
              <span className="text-xs">terkunci</span>
            </li>
          </ul>
          <hr className="border-border" />
          <Link to={`/p/${token}/bayar`} className={buttonClasses("lime", "lg") + " w-full"}>
            Bayar & Buka File HD
          </Link>
          <p className="text-center text-[11px] text-muted">QRIS · Virtual Account · otomatis terbuka setelah lunas</p>
        </aside>
      </div>
    </div>
  );
}
