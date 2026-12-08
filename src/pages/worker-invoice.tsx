import { Link, useParams } from "react-router-dom";
import { Badge } from "../components/badge";
import { buttonClasses } from "../components/button";
import { Card, Panel } from "../components/card";
import { getProject, statusLabel } from "../lib/mock";
import { feePercent, netPayout, platformFee } from "../lib/account";
import { useSettings } from "../lib/settings";
import { formatDateID, formatIDR, invoiceNumber } from "../lib/utils";

/** Halaman 07 Figma — invoice sisi PEKERJA: rincian pendapatan, potongan, payout. */
export default function WorkerInvoice() {
  const { id = "p1" } = useParams();
  const { bankName, accountNumber, accountName } = useSettings();
  const project = getProject(id);

  if (!project) {
    return (
      <div className="mx-auto flex max-w-[720px] flex-col gap-4">
        <h1 className="text-[40px] font-bold tracking-[-0.03em]">Invoice tidak tersedia.</h1>
        <p className="text-sm text-muted">Proyek mungkin sudah dihapus. Kembali ke dashboard untuk melihat daftar proyek.</p>
        <Link to="/" className={buttonClasses("outline", "md") + " w-fit"}>
          Kembali ke dashboard
        </Link>
      </div>
    );
  }

  const fee = platformFee(project.price);
  const net = netPayout(project.price);

  return (
    <div className="mx-auto flex max-w-[900px] flex-col gap-8">
      <div className="flex flex-col gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">KEUANGAN · INVOICE</p>
        <h1 className="text-[40px] font-bold leading-[1.05] tracking-[-0.03em]">Rincian pendapatan</h1>
        <p className="text-[15px] text-muted">Invoice yang sama dilihat kedua pihak, dengan rincian berbeda.</p>
      </div>

      <div id="invoice-print" className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card className="flex flex-col gap-5 p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs text-muted">No. Invoice</p>
              <p className="text-lg font-semibold">{invoiceNumber(project.id)}</p>
              <p className="text-xs text-muted">{formatDateID()}</p>
            </div>
            <Badge tone={project.status === "lunas" ? "paid" : "locked"}>{statusLabel[project.status]}</Badge>
          </div>
          <hr className="border-border" />
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted">Proyek</p>
              <p className="font-medium">{project.name}</p>
            </div>
            <div>
              <p className="text-xs text-muted">Client</p>
              <p className="font-medium">{project.client}</p>
            </div>
          </div>
          <hr className="border-border" />
          <dl className="flex flex-col gap-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Nilai proyek</dt>
              <dd>{formatIDR(project.price)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Potongan platform ({feePercent}%)</dt>
              <dd>{formatIDR(fee)}</dd>
            </div>
            <div className="flex justify-between border-t border-border pt-3 text-base">
              <dt className="font-semibold">Pendapatan bersih</dt>
              <dd className="font-bold">{formatIDR(net)}</dd>
            </div>
          </dl>
        </Card>

        <Panel className="flex flex-col gap-4 self-start">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">PAYOUT</p>
          <div>
            <p className="text-xs text-muted">Ditransfer ke</p>
            <p className="font-semibold">{bankName} · {accountNumber}</p>
            <p className="text-sm text-muted">a.n. {accountName}</p>
          </div>
          <p className="text-2xl font-bold">{formatIDR(net)}</p>
          {/* Proyek lunas = portal ditutup; Buka Proyek hanya untuk yang masih terkunci. */}
          {project.status === "terkunci" && (
            <Link to={`/proyek/${id}/bagikan`} className={buttonClasses("outline", "md") + " w-full no-print"}>
              Buka Proyek
            </Link>
          )}
          <button type="button" onClick={() => window.print()} className={buttonClasses(project.status === "lunas" ? "ink" : "outline", "md") + " no-print w-full"}>
            Unduh Invoice
          </button>
          <p className="text-[11px] text-muted">Dana masuk 1×24 jam setelah pelunasan.</p>
        </Panel>
      </div>
    </div>
  );
}
