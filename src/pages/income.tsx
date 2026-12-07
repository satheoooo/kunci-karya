import { Link } from "react-router-dom";
import { Badge } from "../components/badge";
import { buttonClasses } from "../components/button";
import { Card } from "../components/card";
import { statusLabel, useProjects } from "../lib/mock";
import { feePercent, netPayout, platformFee, planLabel } from "../lib/account";
import { currentMonthYear, formatIDR } from "../lib/utils";

/** Halaman 08 Figma — Pendapatan pekerja: ringkasan pendapatan, potongan platform, payout, daftar proyek lunas. */
export default function Income() {
  const projects = useProjects();
  const paidProjects = projects.filter((p) => p.status === "lunas");

  const totalPendapatan = paidProjects.reduce((s, p) => s + p.price, 0);
  const totalPotongan = platformFee(totalPendapatan);
  const totalPayout = netPayout(totalPendapatan);

  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-12">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
          KEUANGAN · {currentMonthYear()}
        </p>
        <h1 className="text-[40px] font-bold leading-[1.05] tracking-[-0.03em]">
          Ringkasan pendapatan
        </h1>
        <p className="text-[15px] text-muted">
          Semua proyek lunas, potongan platform {feePercent}% (paket {planLabel}), dan total yang akan dicairkan.
        </p>
      </div>

      {/* 3 Kartu Ringkasan */}
      <div className="grid gap-6 md:grid-cols-3">
        <div className="flex flex-col gap-2 rounded-card bg-surface p-8">
          <p className="text-sm font-medium text-muted">Total Pendapatan</p>
          <p className="text-[30px] font-semibold tracking-[-0.02em]">{formatIDR(totalPendapatan)}</p>
          <p className="text-[13px] text-muted">Akumulasi dari {paidProjects.length} proyek lunas</p>
        </div>
        <div className="flex flex-col gap-2 rounded-card bg-surface p-8">
          <p className="text-sm font-medium text-muted">Potongan Platform ({feePercent}%)</p>
          <p className="text-[30px] font-semibold tracking-[-0.02em] text-ink">
            {formatIDR(totalPotongan)}
          </p>
          <p className="text-[13px] text-muted">Dipotong otomatis saat pelunasan</p>
        </div>
        <div className="flex flex-col gap-2 rounded-card bg-surface p-8">
          <p className="text-sm font-medium text-muted">Total Payout</p>
          <p className="text-[30px] font-bold tracking-[-0.02em]">{formatIDR(totalPayout)}</p>
          <p className="text-[13px] text-muted">Masuk rekening 1×24 jam setelah pelunasan</p>
        </div>
      </div>

      {/* Daftar Proyek Lunas */}
      <section aria-labelledby="proyek-lunas" className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h2 id="proyek-lunas" className="text-[22px] font-semibold tracking-[-0.02em]">
            Proyek Lunas ({paidProjects.length})
          </h2>
          {paidProjects.length > 0 && (
            <Link to="/" className="text-sm text-muted hover:text-ink">
              Lihat semua proyek
            </Link>
          )}
        </div>

        <Card className="divide-y divide-border">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-t-card bg-surface px-4 py-4 md:px-6 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted md:grid-cols-[1fr_180px_150px_300px]">
            <span>Nama proyek</span>
            <span className="hidden md:block">Nominal</span>
            <span className="hidden md:block">Status</span>
            <span className="text-right">Aksi</span>
          </div>

          {paidProjects.length === 0 ? (
            <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
              <p className="text-base font-semibold">Belum ada proyek lunas.</p>
              <p className="max-w-[420px] text-sm text-muted">
                Proyek akan muncul di sini setelah klien melunasi pembayaran.
              </p>
              <Link to="/proyek/baru" className={buttonClasses("ink", "md") + " mt-2"}>
                + Buat Proyek Baru
              </Link>
            </div>
          ) : (
            paidProjects.map((p) => (
              <div
                key={p.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-6 md:gap-4 md:px-6 md:grid-cols-[1fr_180px_150px_300px]"
              >
                <div className="min-w-0">
                  <p className="truncate text-[17px] font-semibold">{p.name}</p>
                  <p className="truncate text-xs text-muted">
                    {p.category} · {p.files} berkas
                  </p>
                </div>
                <p className="hidden text-base font-medium md:block">{formatIDR(p.price)}</p>
                <div className="hidden md:block">
                  <Badge tone="paid">{statusLabel[p.status]}</Badge>
                </div>
                <div className="flex items-center justify-end gap-3">
                  <Link
                    to={`/proyek/${p.id}/invoice`}
                    className={buttonClasses("outline", "sm")}
                  >
                    <DocIcon /> Lihat Invoice
                  </Link>
                </div>
              </div>
            ))
          )}
        </Card>
      </section>
    </div>
  );
}

const iconCls = "size-5";
function DocIcon() {
  return (
    <svg className={iconCls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
      <path d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" strokeLinejoin="round" />
      <path d="M14 3v5h5M9 13h6M9 17h6" strokeLinecap="round" />
    </svg>
  );
}