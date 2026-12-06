import { useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { Badge } from "../components/badge";
import { Button, buttonClasses } from "../components/button";
import { Card, Panel } from "../components/card";
import { getProject } from "../lib/mock";
import { formatIDR } from "../lib/utils";

/** Data yang dikirim dari halaman "Buat proyek" via navigate state. */
interface PortalState {
  name: string;
  client: string;
  price: number;
  files: string[];
  watermark: boolean;
}

const steps = [
  { n: "01", title: "Client melihat preview", body: "Karya tampil dengan watermark." },
  { n: "02", title: "Client melakukan pelunasan", body: "" }, // body diisi formatIDR(price)
  { n: "03", title: "File HD terbuka otomatis", body: "Client bisa mengunduh file asli." },
];

/** Halaman 03 Figma — portal siap dibagikan (sisi pekerja). */
export default function SharePortal() {
  const { id = "p1" } = useParams();
  const location = useLocation();
  const state = (location.state ?? null) as PortalState | null;
  // Prioritas: state dari form buat proyek → proyek mock by id → demo.
  const project = getProject(id);
  if (!project && !state) {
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
  const data = state
    ? { name: state.name, client: state.client, price: state.price, files: state.files }
    : {
        name: project!.name,
        client: project!.client,
        price: project!.price,
        // ponytail: nama file digenerate dari slug — ganti dari API saat backend jalan.
        files: Array.from({ length: project!.files }, (_, i) => `${project!.slug}-${String(i + 1).padStart(2, "0")}.jpg`),
      };
  const url = `kuncikarya.id/p/${project?.slug ?? id}`;
  const watermarkOn = state?.watermark ?? true;
  const stepsData = steps.map((s) =>
    s.n === "02" ? { ...s, body: `Bayar ${formatIDR(data.price)} via QRIS / VA.` } : s,
  );
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(`https://${url}`);
    } catch {
      // Clipboard ditolak — abaikan.
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="mx-auto flex max-w-[1100px] flex-col gap-10">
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
              <button type="button" onClick={copy} aria-label="Salin link" className="text-muted hover:text-ink">
                ⧉
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button variant="ink" onClick={copy}>
              {copied ? "Tersalin!" : "Salin Link Portal"}
            </Button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`Lihat karya: https://${url}`)}`}
              target="_blank"
              rel="noreferrer"
              className={buttonClasses("lime", "md")}
            >
              Bagikan via WhatsApp
            </a>
          </div>

          <hr className="border-border" />

          <div className="flex flex-col gap-2">
            <p className="text-xs font-medium">Pesan untuk client</p>
            <p className="break-words text-sm leading-relaxed text-muted">
              Halo {data.client.split(" ")[0]}, karya untuk {data.name} sudah siap! Silakan lihat preview dan
              selesaikan pelunasan {formatIDR(data.price)} melalui link portal ini. File HD otomatis terbuka
              setelah pembayaran.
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
            <p className="truncate text-lg font-semibold">{data.name}</p>
            <p className="truncate text-sm text-muted">{data.client}</p>
          </div>
          <hr className="border-border" />
          <div>
            <p className="text-xs text-muted">Menunggu pelunasan</p>
            <p className="text-2xl font-bold">{formatIDR(data.price)}</p>
            <p className="text-xs text-muted">Pembayaran via QRIS / Virtual Account</p>
          </div>
          <hr className="border-border" />
          <p className="text-sm font-semibold">{data.files.length} file HD terlindungi</p>
          <ul className="flex flex-col gap-2 text-sm">
            {data.files.map((f) => (
              <li key={f} className="flex items-center gap-2">
                <span className="shrink-0 text-muted" aria-hidden="true">
                  ▤
                </span>
                <span className="min-w-0 truncate" title={f}>
                  {f}
                </span>
              </li>
            ))}
            <li className="flex items-center gap-2">
              <span className="text-muted" aria-hidden="true">
                🔒
              </span>
              {watermarkOn ? "Auto-Watermark aktif untuk preview" : "Auto-Watermark nonaktif"}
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
