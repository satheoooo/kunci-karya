import { Link, useParams } from "react-router-dom";
import { Badge } from "../components/badge";
import { buttonClasses } from "../components/button";
import { formatDateID, formatIDR, invoiceNumber } from "../lib/utils";
import { getPortal } from "../lib/mock";

/** Halaman 05 Figma — pembayaran lunas, file HD terbuka, invoice. */
export default function Success() {
  const { token = "" } = useParams();
  const portal = getPortal(token);

  if (!portal) {
    return (
      <div className="mx-auto flex max-w-[720px] flex-col gap-4">
        <h1 className="text-[40px] font-bold tracking-[-0.03em]">Invoice tidak tersedia.</h1>
        <p className="text-sm text-muted">Link portal tidak dikenal atau sudah dinonaktifkan.</p>
        <Link to="/" className={buttonClasses("outline", "md") + " w-fit"}>
          Kembali ke beranda
        </Link>
      </div>
    );
  }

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
          {portal.files.map((f) => (
            <li key={f} className="flex items-center justify-between gap-4 py-4">
              <span className="min-w-0 truncate text-sm font-medium" title={f}>
                {f}
              </span>
              {/* ponytail: href mock — ganti signed URL berbatas waktu dari backend. */}
              <a
                href="#"
                onClick={(e) => e.preventDefault()}
                aria-disabled="true"
                className={buttonClasses("outline", "sm")}
              >
                Unduh
              </a>
            </li>
          ))}
        </ul>
        <p className="text-[11px] text-muted">Link unduhan berlaku 24 jam sejak pembayaran terverifikasi.</p>
      </div>

      {/* Invoice klien (frame 06) */}
      <div id="invoice-print" className="flex flex-col gap-6 rounded-card border border-border p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">INVOICE</p>
            <p className="text-lg font-semibold">{invoiceNumber(portal.slug)}</p>
          </div>
          <div className="flex flex-col items-end gap-3">
            <Badge tone="paid">Lunas</Badge>
            <button type="button" onClick={() => window.print()} className={buttonClasses("outline", "sm") + " no-print"}>
              Unduh Invoice
            </button>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <p className="text-xs text-muted">Ditagihkan kepada</p>
            <p className="font-medium">{portal.client}</p>
            <p className="text-sm text-muted">rina@narastudio.id</p>
          </div>
          <div>
            <p className="text-xs text-muted">Diterbitkan oleh</p>
            <p className="font-medium">{portal.worker}</p>
            <p className="text-sm text-muted">{formatDateID()}</p>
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
              <td className="py-3">{portal.name}</td>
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

        <p className="text-xs text-muted">Metode: QRIS · Bank BCA · pembayaran terverifikasi otomatis.</p>
      </div>

      <p className="text-center">
        <Link to={`/p/${token}`} className="text-sm font-semibold">
          Kembali ke portal
        </Link>
      </p>
    </div>
  );
}
