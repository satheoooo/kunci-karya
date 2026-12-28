import { useState } from "react";
import { Navigate, useOutletContext } from "react-router-dom";
import { Badge } from "../components/badge";
import { Button } from "../components/button";
import { Field } from "../components/field";
import type { PortalInfo } from "../types";
import { formatIDR } from "../lib/utils";

/** Overlay revisi (frame Figma "overlay revisi") — klien minta revisi tanpa akun. */
export default function RevisionOverlay() {
  const portal = useOutletContext<PortalInfo>();
  const [open, setOpen] = useState(true);
  if (!portal.demo) return <Navigate to={`/p/${portal.slug}`} replace />;

  return (
    <div className="mx-auto flex max-w-[720px] flex-col gap-6">
      <div className="flex flex-col gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">DEMO LOKAL</p>
        <h1 className="text-[40px] font-bold leading-[1.05] tracking-[-0.03em]">Minta revisi</h1>
        <p className="text-[15px] text-muted">Sampaikan catatan revisi. Pekerja akan menindaklanjuti.</p>
      </div>

      {open ? (
        <div role="dialog" aria-modal="true" aria-labelledby="revisi-title" className="flex flex-col gap-5 rounded-lg bg-surface p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="revisi-title" className="text-xl font-semibold">
                Ajukan revisi
              </h2>
              <p className="text-sm text-muted">
                {portal.name} · {formatIDR(portal.price)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup panel revisi"
              className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-xl text-muted hover:text-ink"
            >
              ×
            </button>
          </div>

          <Field id="catatan" label="Catatan revisi" placeholder="Tolong perjelas kontras logo pada versi gelap…" />

          <div className="flex flex-wrap items-center gap-3">
            <Badge tone="locked">Menunggu tanggapan</Badge>
            <span className="text-xs text-muted">Maks. 1 revisi gratis untuk proyek ini.</span>
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button variant="ink" onClick={() => setOpen(false)}>
              Kirim Permintaan
            </Button>
          </div>
        </div>
      ) : (
        <Button variant="outline" onClick={() => setOpen(true)} className="self-start">
          Buka lagi panel revisi
        </Button>
      )}
    </div>
  );
}
