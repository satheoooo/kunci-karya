import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Badge } from "../components/badge";
import { buttonClasses } from "../components/button";
import { PreviewImage } from "../components/preview-image";
import { getFileSize, getPortal, getPreviews } from "../lib/mock";
import { useSettings } from "../lib/settings";
import { formatBytes, formatIDR } from "../lib/utils";

export default function ClientPortal() {
  const { token = "" } = useParams();
  const { name: workerName } = useSettings();
  const portal = getPortal(token);
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);
  const stripRef = useRef<HTMLDivElement>(null);
  const scrollStrip = (dir: 1 | -1) => stripRef.current?.scrollBy({ left: dir * 352, behavior: "smooth" });

  // Modal fullscreen: Esc menutup, kunci scroll halaman di belakang.
  useEffect(() => {
    if (!zoom) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setZoom(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [zoom]);

  if (!portal) {
    return (
      <div className="mx-auto flex max-w-[720px] flex-col gap-4">
        <h1 className="text-[40px] font-bold tracking-[-0.03em]">Portal tidak ditemukan.</h1>
        <p className="text-sm text-muted">Link mungkin salah ketik atau sudah dinonaktifkan pemilik karya.</p>
        <Link to="/" className={buttonClasses("outline", "md") + " w-fit"}>
          Kembali ke beranda
        </Link>
      </div>
    );
  }

  const { files } = portal;
  // Thumbnail dari file yang diunggah pekerja; file non-gambar jatuh ke picsum.
  const thumbs = getPreviews(portal.slug);
  const preview = (i: number) => thumbs[i] ?? undefined;
  // Index diklem: daftar file bisa menyusut (mis. setelah edit proyek).
  const current = files[Math.min(active, Math.max(files.length - 1, 0))] ?? "—";

  return (
    <div className="flex flex-col gap-8">
      {/* Judul */}
      <div className="flex flex-col gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">PORTAL PRIVAT · TANPA AKUN</p>
        <h1 className="max-w-[820px] text-[44px] font-bold leading-[1.05] tracking-[-0.03em]">{portal.name}</h1>
        <p className="text-[15px] text-muted">
          Karya dari <strong className="font-semibold text-ink">{workerName}</strong> · preview ter-watermark, file
          HD terbuka setelah pelunasan.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_420px]">
        {/* Preview + thumbnail */}
        <div className="flex min-w-0 flex-col gap-4">
          <div className="relative overflow-hidden rounded-card border border-border bg-surface">
            <PreviewImage src={preview(active)} seed={`karya-${active}`} className="aspect-[3/2] w-full" onZoom={() => setZoom(true)} />
            <span className="absolute left-4 top-4">
              <Badge tone="locked">File HD Terkunci</Badge>
            </span>
            {/* Nama file aktif — biar client tahu harus nyebut apa saat revisi */}
            <p
              title={current}
              className="absolute right-4 top-4 max-w-[45%] truncate rounded-pill bg-canvas/90 px-3 py-1.5 text-[11px] font-semibold"
            >
              {current}
            </p>
            <p className="absolute bottom-4 right-4 rounded-pill bg-canvas/90 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.06em]">
              PREVIEW · BUKAN FILE ASLI
            </p>
          </div>
          {/* Strip thumbnail: geser horizontal, semua file bisa dipreview */}
          <div className="relative">
            <div ref={stripRef} className="flex snap-x gap-4 overflow-x-auto pb-1 [scrollbar-width:thin]">
              {files.map((f, i) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-pressed={active === i}
                  aria-label={`Preview ${f}`}
                  className="group w-44 shrink-0 snap-start text-left"
                >
                  <div
                    className={
                      "overflow-hidden rounded-card border transition-apple " +
                      (active === i ? "border-ink" : "border-border opacity-70 group-hover:opacity-100")
                    }
                  >
                    <PreviewImage src={preview(i)} seed={`karya-${i}`} className="aspect-[4/3] w-full" />
                  </div>
                  <span className="mt-1.5 block truncate text-xs text-muted" title={f}>
                    {f}
                  </span>
                  <span className="block text-[11px] text-muted">{formatBytes(getFileSize(portal.slug, i))}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              aria-label="Geser ke kiri"
              onClick={() => scrollStrip(-1)}
              className="absolute -left-3 top-[calc(50%-22px)] grid size-11 place-items-center rounded-full border border-border bg-canvas text-muted shadow-sm hover:text-ink"
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="Geser ke kanan"
              onClick={() => scrollStrip(1)}
              className="absolute -right-3 top-[calc(50%-22px)] grid size-11 place-items-center rounded-full border border-border bg-canvas text-muted shadow-sm hover:text-ink"
            >
              ›
            </button>
          </div>
        </div>

        {/* Ringkasan + CTA */}
        <aside className="flex flex-col gap-5 self-start rounded-lg bg-surface p-8">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">PELUNASAN</p>
            <Badge tone={portal.paid ? "paid" : "locked"}>{portal.paid ? "Lunas" : "Terkunci"}</Badge>
          </div>
          <div>
            <p className="text-[32px] font-bold tracking-[-0.02em]">{formatIDR(portal.price)}</p>
            <p className="text-sm text-muted">
              {portal.paid ? "Sudah dibayar · file HD terbuka" : "Belum dibayar · tidak ada potongan tersembunyi"}
            </p>
          </div>
          <hr className="border-border" />
          <ul className="flex max-h-64 flex-col gap-2 overflow-y-auto pr-1 text-sm [scrollbar-width:thin]">
            {files.map((f, i) => (
              <li key={f} className="flex items-center justify-between gap-3">
                <span className="min-w-0 truncate" title={f}>
                  {f}
                </span>
                <span className="shrink-0 text-xs text-muted">{formatBytes(getFileSize(portal.slug, i))}</span>
              </li>
            ))}
          </ul>
          <hr className="border-border" />
          {portal.paid ? (
            <Link to={`/p/${token}/sukses`} className={buttonClasses("lime", "lg") + " w-full"}>
              Lihat Invoice & File HD
            </Link>
          ) : (
            <Link to={`/p/${token}/bayar`} className={buttonClasses("lime", "lg") + " w-full"}>
              Bayar & Buka File HD
            </Link>
          )}
          <p className="text-center text-[11px] text-muted">QRIS · Virtual Account · otomatis terbuka setelah lunas</p>
        </aside>
      </div>

      {zoom && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Preview penuh ${current}`}
          className="fixed inset-0 z-50 flex flex-col bg-ink/95 p-4 sm:p-8"
          onClick={() => setZoom(false)}
        >
          <div className="flex items-center justify-between gap-4 text-canvas">
            <p className="min-w-0 truncate text-sm font-medium" title={current}>
              {current} · {formatBytes(getFileSize(portal.slug, active))}
            </p>
            <button
              type="button"
              onClick={() => setZoom(false)}
              aria-label="Tutup preview"
              className="grid size-11 shrink-0 place-items-center rounded-full bg-canvas/10 text-2xl leading-none hover:bg-canvas/20"
            >
              ×
            </button>
          </div>
          <div className="mt-4 min-h-0 flex-1 overflow-auto" onClick={(e) => e.stopPropagation()}>
            <PreviewImage
              src={preview(active)}
              seed={`karya-${active}`}
              className="mx-auto h-full w-full rounded-card"
            />
          </div>
          <p className="mt-3 text-center text-[11px] text-canvas/70">
            Preview ber-watermark · Esc untuk menutup · bukan file asli
          </p>
        </div>
      )}
    </div>
  );
}
