import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Badge } from "../components/badge";
import { buttonClasses } from "../components/button";
import { PreviewImage } from "../components/preview-image";
import { getFileSize, getPortal, getPreviews, loadProjectPreviews } from "../lib/mock";
import { useSettings } from "../lib/settings";
import { formatBytes, formatIDR } from "../lib/utils";

export default function ClientPortal() {
  const { token = "" } = useParams();
  const { name: workerName } = useSettings();
  const portal = getPortal(token);
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const zoomButton = useRef<HTMLButtonElement>(null);

  const [loaded, setLoaded] = useState<{ token: string; images: string[] }>();
  useEffect(() => {
    let active = true;
    loadProjectPreviews(token).then(images => {
      if (active) setLoaded({ token, images });
    });
    return () => { active = false; };
  }, [token]);

  // Modal fullscreen: Esc menutup, kunci scroll halaman di belakang.
  useEffect(() => {
    if (!zoom) return;
    const modal = dialog.current;
    const trigger = zoomButton.current;
    modal?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      modal?.close();
      trigger?.focus();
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
  const thumbs = loaded?.token === token ? loaded.images : getPreviews(token);
  const preview = (i: number) => thumbs[i] ?? undefined;
  // Index diklem: daftar file bisa menyusut (mis. setelah edit proyek).
  const current = files[Math.min(active, Math.max(files.length - 1, 0))] ?? "—";

  return (
    <div className="flex flex-col gap-8">
      {/* Judul */}
      <div className="flex flex-col gap-3">
        <h1 className="max-w-[820px] break-words text-3xl font-bold leading-tight tracking-[-0.03em] sm:text-[44px]">{portal.name}</h1>
        <p className="text-[15px] text-muted">
          Karya dari <strong className="font-semibold text-ink">{workerName}</strong>
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_420px]">
        {/* Preview + thumbnail */}
        <div className="flex min-w-0 flex-col gap-4">
          <div className="relative overflow-hidden rounded-card border border-border bg-surface">
            {preview(active) ? <PreviewImage key={`${token}-${active}`} src={preview(active)} watermark={portal.watermark} className="aspect-[3/2] w-full" /> :
              <div className="px-6 py-10 text-sm text-muted" role="status">
                {loaded?.token !== token ? "Memuat preview proyek…" : /\.(pdf|mp4)$/i.test(current) ? "Format file ini tidak memiliki preview gambar." : "Foto belum tersimpan di browser ini. Pemilik proyek dapat memasang foto asli melalui Edit proyek › Ganti file."}
              </div>}
            <div className="flex min-h-12 items-center justify-between gap-3 border-t border-border bg-canvas px-4">
              <p title={current} className="min-w-0 truncate text-sm font-medium">{current}</p>
              {preview(active) && <button ref={zoomButton} type="button" className="min-h-11 shrink-0 text-sm font-semibold underline underline-offset-4" onClick={() => setZoom(true)}>Perbesar preview</button>}
            </div>
          </div>
          {/* Strip thumbnail: geser horizontal, semua file bisa dipreview */}
          <div className="relative">
            <div className="flex snap-x gap-3 overflow-x-auto p-1 [scrollbar-width:thin]">
              {files.map((f, i) => (
                <button
                  key={`${i}-${f}`}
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
                    {preview(i) ? <PreviewImage src={preview(i)} watermark={portal.watermark} className="aspect-[4/3] w-full" /> : <span className="block px-3 py-2 text-xs font-medium">File {i + 1}</span>}
                  </div>
                  <span className="mt-1.5 block truncate text-xs text-muted" title={f}>
                    {f}
                  </span>
                  <span className="block text-[11px] text-muted">{formatBytes(getFileSize(portal.slug, i))}</span>
                </button>
              ))}
            </div>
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
              <li key={`${i}-${f}`} className="flex items-center justify-between gap-3">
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
        <dialog
          ref={dialog}
          onCancel={() => setZoom(false)}
          aria-label={`Preview penuh ${current}`}
          className="fixed inset-0 flex h-dvh max-h-none w-screen max-w-none flex-col bg-ink p-4 sm:p-8"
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
              watermark={portal.watermark}
              className="mx-auto h-full w-full rounded-card"
            />
          </div>
          <p className="mt-3 text-center text-[11px] text-canvas/70">
            Tekan Esc untuk menutup preview
          </p>
        </dialog>
      )}
    </div>
  );
}
