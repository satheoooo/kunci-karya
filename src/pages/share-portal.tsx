import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Badge } from "../components/badge";
import { Button, buttonClasses } from "../components/button";
import { Card, Panel } from "../components/card";
import { getProject } from "../lib/mock";
import { formatIDR, portalUrl } from "../lib/utils";

const steps = [
  { n: "01", title: "Client melihat preview", body: "Karya tampil dengan watermark." },
  { n: "02", title: "Client melakukan pelunasan", body: "" }, // body diisi formatIDR(price)
  { n: "03", title: "File HD terbuka otomatis", body: "Client bisa mengunduh file asli." },
];

/** Halaman 03 Figma — portal siap dibagikan (sisi pekerja). */
export default function SharePortal() {
  const { id = "p1" } = useParams();
  const [copied, setCopied] = useState(false);
  const project = getProject(id);
  if (!project) {
    return (
      <div className="mx-auto flex max-w-[720px] flex-col gap-4">
        <h1 className="text-[40px] font-bold tracking-[-0.03em]">Portal tidak tersedia.</h1>
        <p className="text-sm text-muted">Proyek mungkin sudah dihapus. Kembali ke dashboard untuk melihat daftar proyek.</p>
        <Link to="/" className={buttonClasses("outline", "md") + " w-fit"}>
          Kembali ke dashboard
        </Link>
      </div>
    );
  }
  const { name, client, price, slug, files } = project;
  const url = portalUrl(slug);
  // ponytail: nama file digenerate dari slug — ganti dari API saat backend jalan.
  const fileNames = Array.from({ length: files }, (_, i) => `${slug}-${String(i + 1).padStart(2, "0")}.jpg`);
  const stepsData = steps.map((s) =>
    s.n === "02" ? { ...s, body: `Bayar ${formatIDR(price)} via QRIS / VA.` } : s,
  );
  // Satu sumber isi: WA pakai *bold*, panel pakai <strong>.
  const greet = `Halo ${client} 👋,`;
  const build = (bold: (s: string) => string) =>
    [
      greet,
      "",
      `Dengan senang hati saya informasikan bahwa pengerjaan proyek "${bold(name)}" telah selesai dan siap untuk ditinjau ✨`,
      "",
      "Silakan akses tautan portal klien di bawah ini untuk melihat preview hasil akhir sekaligus menyelesaikan administrasi pelunasan:",
      `🔗 ${url}`,
      "",
      "Detail Ringkas:",
      `- Proyek: ${bold(name)}`,
      `- Sisa Pelunasan: ${bold(formatIDR(price))}`,
      "- Akses File: Seluruh master file dan aset resolusi tinggi akan otomatis terbuka dan siap diunduh segera setelah pembayaran terkonfirmasi oleh sistem.",
      "",
      "Jika ada pertanyaan atau kendala saat mengakses portal, silakan beri tahu saya. Terima kasih banyak atas kerja samanya! 🙏",
    ].join("\n");
  const message = build((s) => `*${s}*`); // WhatsApp markdown
  // Pesan bisa diedit pekerja sebelum dikirim; default = template di atas.
  const [draft, setDraft] = useState<string | null>(null);
  const waText = draft ?? message;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard ditolak — abaikan.
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="mx-auto flex max-w-[1100px] flex-col gap-10">
      <Link
        to="/"
        className={buttonClasses("outline", "sm") + " w-fit gap-1.5 text-muted hover:text-ink"}
      >
        <span aria-hidden="true">←</span> Kembali ke dashboard
      </Link>

      <div className="flex flex-col gap-3">
        <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-status-paid-ink">
          <span aria-hidden="true">✓</span> PORTAL SIAP DIBAGIKAN
        </p>
        <h1 className="text-[44px] font-bold leading-[1.05] tracking-[-0.03em]">Karya terkunci Tinggal bagikan.</h1>
        <p className="text-[15px] text-muted">Kirim link ke client. Preview bisa dilihat, file HD tetap terlindungi.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_420px]">
        {/* Share panel */}
        <Card className="flex flex-col gap-6 p-8">
          <div>
            <h2 className="text-xl font-semibold">Satu link untuk semuanya.</h2>
            <p className="text-sm text-muted">Preview, revisi, dan pelunasan dalam satu portal.</p>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="portal-link" className="text-xs font-medium">
              Link portal client
            </label>
            <div className="flex items-center rounded-lg bg-surface px-4 py-3">
              <input id="portal-link" readOnly value={url} className="w-full bg-transparent text-sm outline-none" />
              <button type="button" onClick={copy} aria-label="Salin link" className="cursor-pointer text-muted hover:text-ink">
                <CopyIcon />
              </button>
              <span aria-live="polite" className="sr-only">
                {copied ? "Link tersalin" : ""}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button variant="ink" onClick={copy}>
              {copied ? "Tersalin!" : "Salin Link Portal"}
            </Button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(waText)}`}
              target="_blank"
              rel="noreferrer"
              className={buttonClasses("lime", "md")}
            >
              Bagikan via WhatsApp
            </a>
          </div>

          <hr className="border-border" />

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="client-message" className="text-xs font-medium">
                Pesan untuk client
              </label>
              {draft !== null && (
                <button
                  type="button"
                  onClick={() => setDraft(null)}
                  className="cursor-pointer text-xs text-muted underline hover:text-ink"
                >
                  Kembalikan template
                </button>
              )}
            </div>
            <textarea
              id="client-message"
              value={waText}
              onChange={(e) => setDraft(e.target.value)}
              rows={10}
              className="w-full resize-y rounded-lg border border-border bg-canvas p-4 text-sm leading-relaxed text-muted focus:outline-none focus:ring-2 focus:ring-ink"
            />
            <p className="text-[11px] text-muted">
              Bisa diedit sebelum dikirim. Tombol WhatsApp memakai teks ini.
            </p>
          </div>
        </Card>

        {/* Ringkasan proyek */}
        <Panel className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">RINGKASAN PROYEK</p>
            <Badge tone="locked">Terkunci</Badge>
          </div>
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold">{name}</p>
            <p className="truncate text-sm text-muted">{client}</p>
          </div>
          <hr className="border-border" />
          <div>
            <p className="text-xs text-muted">Menunggu pelunasan</p>
            <p className="text-2xl font-bold">{formatIDR(price)}</p>
            <p className="text-xs text-muted">Pembayaran via QRIS / Virtual Account</p>
          </div>
          <hr className="border-border" />
          <p className="text-sm font-semibold">{fileNames.length} file HD terlindungi</p>
          <ul className="flex flex-col gap-2 text-sm">
            {fileNames.map((f) => (
              <li key={f} className="flex items-center gap-2">
                <span className="shrink-0 text-muted" aria-hidden="true">
                  <FileIcon />
                </span>
                <span className="min-w-0 truncate" title={f}>
                  {f}
                </span>
              </li>
            ))}
            <li className="flex items-center gap-2">
              <span className="shrink-0 text-muted" aria-hidden="true">
                <LockIcon />
              </span>
              Auto-Watermark aktif untuk preview
            </li>
          </ul>
          <hr className="border-border" />
          <div className="grid grid-cols-2 gap-3">
            <Link to={`/proyek/${id}/edit`} className={buttonClasses("outline", "md")}>
              Edit Proyek
            </Link>
            <Link to={`/proyek/${id}/hapus`} className={buttonClasses("outline", "md")}>
              Hapus Proyek
            </Link>
          </div>
        </Panel>
      </div>

      {/* Langkah selanjutnya */}
      <section className="flex flex-col gap-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">SETELAH LINK DIBAGIKAN</p>
        <div className="grid gap-6 md:grid-cols-3">
          {stepsData.map((s) => (
            <div key={s.n} className="flex flex-col gap-2">
              <p className="text-sm font-semibold">{s.n}</p>
              <p className="font-semibold">{s.title}</p>
              <p className="text-sm text-muted">{s.body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

const iconCls = "size-5";
function CopyIcon() {
  return (
    <svg className={iconCls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M15 5H6a1 1 0 0 0-1 1v9" strokeLinecap="round" />
    </svg>
  );
}
function FileIcon() {
  return (
    <svg className={iconCls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
      <path d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" strokeLinejoin="round" />
      <path d="M14 3v5h5" strokeLinecap="round" />
    </svg>
  );
}
function LockIcon() {
  return (
    <svg className={iconCls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" strokeLinecap="round" />
    </svg>
  );
}
