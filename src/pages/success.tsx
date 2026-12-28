import { Link, Navigate, useOutletContext } from "react-router-dom";
import { Badge } from "../components/badge";
import { buttonClasses } from "../components/button";
import { formatDateID, formatIDR } from "../lib/utils";
import type { PortalInfo } from "../types";

/** Halaman 05 Figma — pembayaran lunas, file HD terbuka, invoice. */
export default function Success() {
  const portal = useOutletContext<PortalInfo>();
  const { slug: token, invoice } = portal;
  if (!portal.paid || !invoice) return <Navigate to={`/p/${token}`} replace />;

  return (
    <div className="mx-auto flex max-w-[900px] flex-col gap-8">
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="grid size-14 place-items-center rounded-full bg-status-paid text-2xl text-status-paid-ink" aria-hidden="true">
          ✓
        </span>
        <h1 className="text-[40px] font-bold leading-[1.05] tracking-[-0.03em]">Pelunasan diterima</h1>
        <p className="max-w-[560px] text-[15px] text-muted">
          Terima kasih! File HD untuk {portal.name} kini terbuka dan bisa diunduh.
        </p>
      </div>

      {/* File HD terbuka */}
      <div className="flex flex-col gap-4 rounded-card border border-border p-8">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">File HD</h2>
          <Badge tone="paid">Terbuka</Badge>
        </div>
        <ul className="max-h-72 divide-y divide-border overflow-y-auto pr-1 [scrollbar-width:thin]">
          {portal.files.map(({ name: f, download_url }, i) => (
            <li key={i} className="flex items-center justify-between gap-4 py-4">
              <span className="min-w-0 truncate text-sm font-medium" title={f}>
                {f}
              </span>
              {download_url ? (
                <a href={download_url} referrerPolicy="no-referrer" className={buttonClasses("outline")}
                  aria-label={`Unduh ${f}`}>Unduh</a>
              ) : <span className="text-sm text-muted">Unduhan belum tersedia</span>}
            </li>
          ))}
        </ul>
        <p className="text-[11px] text-muted">Tautan unduhan berlaku 24 jam. Muat ulang portal untuk memperbaruinya.</p>
      </div>

      {/* Invoice klien (frame 06) */}
      <div id="invoice-print" className="flex flex-col gap-6 rounded-card border border-border p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">INVOICE</p>
            <p className="text-lg font-semibold break-all">{invoice.number}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 sm:flex-col sm:items-end">
            <Badge tone="paid">Lunas</Badge>
            <button type="button" onClick={() => window.print()} className={buttonClasses("outline") + " no-print"}>
              Unduh Invoice
            </button>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <p className="text-xs text-muted">Ditagihkan kepada</p>
            <p className="font-medium">{portal.client}</p>
          </div>
          <div>
            {portal.worker && <p className="font-medium">{portal.worker}</p>}
            {invoice.paid_at && <p className="text-sm text-muted">Lunas pada {formatDateID(new Date(invoice.paid_at))}</p>}
          </div>
        </div>

        <table className="w-full text-left text-sm">
          <thead>
            <tr className="text-[11px] uppercase tracking-[0.06em] text-muted">
              <th className="py-2 font-semibold">Deskripsi</th>
              <th className="py-2 text-right font-semibold">Jumlah</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="py-3 break-words [overflow-wrap:anywhere]">{portal.name}</td>
              <td className="py-3 text-right">{formatIDR(portal.price)}</td>
            </tr>
            <tr>
              <td className="py-3 text-muted">Biaya admin</td>
              <td className="py-3 text-right text-muted">Rp0</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td className="py-3 font-semibold">Total dibayar</td>
              <td className="py-3 text-right text-lg font-bold">{formatIDR(portal.price)}</td>
            </tr>
          </tfoot>
        </table>

      </div>

      <p className="text-center">
        <Link to={`/p/${token}`} className="text-sm font-semibold">
          Kembali ke portal
        </Link>
      </p>
    </div>
  );
}
