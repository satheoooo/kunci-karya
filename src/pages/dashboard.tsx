import { useState } from "react";
import { Link } from "react-router-dom";
import { Badge } from "../components/badge";
import { buttonClasses } from "../components/button";
import { Card } from "../components/card";
import { statusLabel, useProjects } from "../lib/mock";
import { feePercent, planLabel } from "../lib/account";
import { useSettings } from "../lib/settings";
import { currentMonthYear, formatIDR, greetingID } from "../lib/utils";
import type { Project, ProjectStatus } from "../types";

const badgeTone: Record<ProjectStatus, "locked" | "paid"> = {
  terkunci: "locked",
  lunas: "paid",
};

/** Ringkasan dihitung dari daftar proyek live (bukan angka hardcode). */
function useStats(projects: Project[]) {
  const totalPendapatan = projects.filter((p) => p.status === "lunas").reduce((s, p) => s + p.price, 0);
  const menunggu = projects.filter((p) => p.status === "terkunci");
  const nominalMenunggu = menunggu.reduce((s, p) => s + p.price, 0);
  return [
    { label: "Total Pendapatan", value: formatIDR(totalPendapatan), caption: "Akumulasi pendapatan dari proyek lunas." },
    {
      label: "Menunggu Pelunasan",
      value: `${menunggu.length} Proyek`,
      caption: nominalMenunggu > 0 ? `Total ${formatIDR(nominalMenunggu)} menunggu dibayar` : "Tidak ada proyek menunggu.",
    },
    {
      label: "Paket Aktif",
      value: `${planLabel} · ${feePercent}% Potongan`,
      badge: `${planLabel.toUpperCase()} AKTIF`,
      caption: feePercent === 0 ? "Tanpa potongan platform untuk setiap proyek." : `Potongan ${feePercent}% per proyek lunas.`,
    },
  ] as const;
}

/** Halaman 01 Figma — dashboard utama pekerja kreatif. */
export default function Dashboard() {
  const [copied, setCopied] = useState<string | null>(null);
  const { name } = useSettings();
  const firstName = name.trim().split(/\s+/)[0] || "kamu";
  const projects = useProjects();
  const stats = useStats(projects);
  const empty = projects.length === 0;

  async function copyLink(slug: string) {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/p/${slug}`);
    } catch {
      // Clipboard ditolak (http non-localhost) — biarkan, tombol tetap render.
    }
    setCopied(slug);
    setTimeout(() => setCopied(null), 1500);
  }

  return (
    <div className="flex flex-col gap-12">
      {/* Sapaan + periode */}
      <div className="flex items-start justify-between gap-6">
        <div className="flex flex-col gap-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">RUANG KERJA KREATIF</p>
          <h1 className="text-[44px] font-bold leading-[1.05] tracking-[-0.03em]">Fokus berkarya Bayaran terjaga.</h1>
          <p className="text-[15px] text-muted">{greetingID()}, {firstName}. Semua karya dan pembayaranmu, dalam satu ruang.</p>
        </div>
        <p className="hidden shrink-0 pt-1 text-[11px] font-medium uppercase tracking-[0.08em] text-muted md:block">
          {currentMonthYear()}
        </p>
      </div>

      {/* Ringkasan 3 kartu */}
      <div className="grid gap-6 md:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col gap-2 rounded-card bg-surface p-8">
            <p className="text-sm font-medium text-muted">{s.label}</p>
            <div className="flex items-center gap-4">
              <p className="text-[30px] font-semibold tracking-[-0.02em]">{s.value}</p>
            </div>
            {"badge" in s ? <Badge tone="pro">{s.badge}</Badge> : null}
            {"caption" in s ? <p className="text-[13px] text-muted">{s.caption}</p> : null}
          </div>
        ))}
      </div>

      {/* Daftar proyek */}
      <section aria-labelledby="daftar-proyek" className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h2 id="daftar-proyek" className="text-[26px] font-semibold tracking-[-0.02em]">
            Proyek kamu
          </h2>
          <span className="text-sm text-muted">{projects.length} proyek</span>
        </div>

        <Card className="divide-y divide-border">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-t-card bg-surface px-4 py-4 md:px-6 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted md:grid-cols-[1fr_180px_150px_300px]">
            <span>Nama proyek</span>
            <span className="hidden md:block">Nominal</span>
            <span className="hidden md:block">Status</span>
            <span className="text-right">Aksi</span>
          </div>

          {empty ? (
            <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
              <p className="text-base font-semibold">Belum ada proyek.</p>
              <p className="max-w-[420px] text-sm text-muted">
                Mulai dengan membuat proyek baru — unggah file HD, atur nominal, lalu bagikan link portal ke client.
              </p>
              <Link to="/proyek/baru" className={buttonClasses("ink", "md") + " mt-2"}>
                + Buat Proyek Baru
              </Link>
            </div>
          ) : (
            projects.map((p) => (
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
                <Badge tone={badgeTone[p.status]}>{statusLabel[p.status]}</Badge>
              </div>
                <div className="flex items-center justify-end gap-3">
                  <RowAction project={p} copied={copied === p.slug} onCopy={() => copyLink(p.slug)} />
                  {p.status === "terkunci" && (
                    <Link to={`/proyek/${p.id}/edit`} aria-label={`Edit ${p.name}`} className="shrink-0 text-muted hover:text-ink">
                      <PencilIcon />
                    </Link>
                  )}
                  <Link to={`/proyek/${p.id}/hapus`} aria-label={`Hapus ${p.name}`} className="shrink-0 text-muted hover:text-ink">
                    <TrashIcon />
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

/** Aksi kontekstual per-status. Semua menuju rute KERJA, bukan portal klien. */
function RowAction({ project, copied, onCopy }: { project: Project; copied: boolean; onCopy: () => void }) {
  if (project.status === "lunas") {
    return (
      <Link to={`/proyek/${project.id}/invoice`} className={buttonClasses("outline", "sm")}>
        <DocIcon /> Lihat Invoice
      </Link>
    );
  }
  return (
    <button type="button" onClick={onCopy} className={buttonClasses("outline", "sm") + " shrink-0 whitespace-nowrap"}>
      <LinkIcon /> {copied ? "Tersalin!" : "Salin Link Portal"}
      <span aria-live="polite" className="sr-only">
        {copied ? "Link tersalin" : ""}
      </span>
    </button>
  );
}

const iconCls = "size-5";
function LinkIcon() {
  return (
    <svg className={iconCls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
      <path d="M9.5 14.5 14.5 9.5M8 12 6 14a3 3 0 1 0 4 4l2-2M16 12l2-2a3 3 0 1 0-4-4l-2 2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function DocIcon() {
  return (
    <svg className={iconCls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
      <path d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" strokeLinejoin="round" />
      <path d="M14 3v5h5M9 13h6M9 17h6" strokeLinecap="round" />
    </svg>
  );
}
function PencilIcon() {
  return (
    <svg className={iconCls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
      <path d="m16 4 4 4M4 20l4-1 10-10-3-3L5 16l-1 4Z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function TrashIcon() {
  return (
    <svg className={iconCls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
      <path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13M10 11v6M14 11v6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
