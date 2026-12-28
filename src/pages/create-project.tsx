import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/button";
import { Field } from "../components/field";
import { Panel } from "../components/card";
import { addProject } from "../lib/mock";
import { feePercent } from "../lib/account";
import { filesToPreviews } from "../lib/preview";
import { useSettings } from "../lib/settings";

/** Langkah pekerja: 01 unggah & atur → 02 bagikan portal. */
function Steps({ active }: { active: 1 | 2 }) {
  const step = (n: 1 | 2, label: string) => (
    <span className={n === active ? "font-semibold text-ink" : "text-muted"}>{label}</span>
  );
  return (
    <p className="flex items-center gap-2 text-sm">
      {step(1, "01 Unggah & atur")} <span className="text-muted">/</span> {step(2, "02 Bagikan portal")}
    </p>
  );
}

function LockIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" strokeLinecap="round" />
    </svg>
  );
}

function SelectedPhoto({ file }: { file: File }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const source = URL.createObjectURL(file);
    setUrl(source);
    return () => URL.revokeObjectURL(source);
  }, [file]);
  return url && <img src={url} width={48} height={48} alt="" className="size-12 shrink-0 rounded-lg object-cover" />;
}

function formatBytes(n: number): string {
  if (n >= 1_048_576) return `${(n / 1_048_576).toFixed(1).replace(".", ",")} MB`;
  if (n >= 1024) return `${Math.round(n / 1024)} KB`;
  return `${n} B`;
}

/** Halaman 02 Figma — buat proyek & kunci file HD. */
export default function CreateProject() {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const settings = useSettings();
  const [watermark, setWatermark] = useState(settings.watermarkEnabled);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [nama, setNama] = useState("");
  const [client, setClient] = useState("");
  const [nominal, setNominal] = useState(""); // digit mentah — tampil diformat Rp
  const price = Number(nominal || 0);
  const canSubmit = files.length > 0 && nama.trim() !== "" && client.trim() !== "" && price > 0;

  function addFiles(list: FileList | null) {
    if (!list?.length) return;
    // Snapshot sinkron: FileList live — input.value di-clear setelah ini, jadi
    // updater React (deferred) harus pakai salinan, bukan FileList aslinya.
    const copies = Array.from(list);
    const accepted = copies.filter(f => /\.(jpe?g|png|pdf|mp4)$/i.test(f.name) && f.size <= 2_000_000_000);
    setError(accepted.length === copies.length ? "" : "Sebagian file tidak ditambahkan. Pilih JPG, PNG, PDF, atau MP4 hingga 2 GB per file.");
    setFiles((prev) => [...prev, ...accepted]);
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !canSubmit) {
      if (!files.length) inputRef.current?.focus();
      return;
    }
    // ponytail: belum upload ke R2 — file hanya nama + thumbnail preview; kirim ke API saat backend jalan.
    setBusy(true);
    try {
      const previews = await filesToPreviews(files);
      const p = await addProject({
        worker: settings.name,
        watermark,
        fileNames: files.map(f => f.name),
        name: nama.trim(),
        client: client.trim(),
        price,
        files: files.length,
        status: "terkunci",
        category: "Lainnya",
      }, previews);
      navigate(`/proyek/${p.id}/bagikan`);
    } catch {
      setError("Preview gagal disiapkan. Coba buat portal sekali lagi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-[1100px] flex-col gap-10">
      <div className="text-sm font-medium text-muted">
        <Steps active={1} />
      </div>

      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-bold leading-tight tracking-[-0.03em] sm:text-[44px]">Buat portal proyek</h1>
        <p className="max-w-[640px] text-[15px] text-muted">
          Pilih file karya dan tentukan nominal pelunasan untuk klien.
        </p>
      </div>

      <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_420px]">
        {/* Kolom kiri: file karya */}
        <section className="flex flex-col gap-6">
          <h2 className="text-[22px] font-semibold">File karya</h2>

          <label
            htmlFor="file"
            onDragOver={e => e.preventDefault()}
            onDrop={e => { e.preventDefault(); if (!busy) addFiles(e.dataTransfer.files); }}
            className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-card border border-dashed border-muted bg-surface px-6 py-10 text-center focus-within:outline-2 hover:border-ink sm:py-14"
          >
            <svg className="size-8 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
              <path d="M12 16V4m0 0L8 8m4-4 4 4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <p className="text-base">
              <span className="font-semibold">Tarik file HD ke sini</span> <span className="text-muted">atau</span>{" "}
              <span className="font-semibold">pilih file</span>
            </p>
            <p className="text-xs text-muted">JPG, PNG, PDF, MP4</p>
            <p className="text-[11px] text-muted">Maks. 2 GB per file</p>
            <input
              ref={inputRef}
              id="file"
              type="file"
              multiple
              disabled={busy}
              accept="image/jpeg,image/png,application/pdf,video/mp4"
              className="sr-only"
              onChange={(e) => {
                addFiles(e.target.files);
                e.target.value = ""; // izinkan pilih file yang sama lagi
              }}
            />
          </label>

          {error && <p role="alert" className="text-sm font-medium text-status-locked-ink">{error}</p>}
          {files.length > 0 ? (
            <>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold">{files.length} file dipilih</span>
              </div>

              <ul className="divide-y divide-border rounded-card border border-border">
                {files.map((f, i) => (
                  <li key={`${f.name}-${i}`} className="flex items-center gap-4 px-5 py-4">
                    {f.type.startsWith("image/") ? <SelectedPhoto file={f} /> : <span className="grid size-10 place-items-center rounded-lg bg-surface text-muted" aria-hidden="true">
                      ▦
                    </span>}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{f.name}</p>
                      <p className="text-xs text-muted">{formatBytes(f.size)}</p>
                    </div>
                    <span className="text-status-paid-ink" aria-hidden="true">
                      ✓
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFile(i)}
                      disabled={busy}
                      aria-label={`Hapus ${f.name}`}
                      className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-muted hover:text-ink"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-xs text-muted">Preview gambar hingga 1920 piksel. PDF dan video ditampilkan sebagai nama file.</p>
          )}

          <div className="flex items-center justify-between gap-4 rounded-card border border-border p-5">
            <div>
              <p className="text-sm font-semibold">Watermark pada preview</p>
              <p className="text-xs text-muted">File asli tetap utuh, preview lebih terlindungi.</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={watermark}
              aria-label="Auto-Watermark"
              onClick={() => setWatermark((w) => !w)}
              className={
                "flex h-11 w-14 shrink-0 items-center rounded-pill border-[8px] border-transparent bg-clip-padding p-1 transition-colors " +
                (watermark ? "justify-end bg-accent-lime" : "justify-start bg-border")
              }
            >
              <span className="block size-5 rounded-full bg-ink" />
            </button>
          </div>
        </section>

        {/* Kolom kanan: detail & pembayaran */}
        <Panel className="flex flex-col gap-4 self-start">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <LockIcon /> Detail & pembayaran
          </h2>
          <Field
            id="nama"
            label="Nama proyek"
            placeholder="Foto katalog Koleksi Raya"
            required
            value={nama}
            onChange={(e) => setNama(e.target.value)}
          />
          <Field
            id="client"
            label="Nama klien"
            placeholder="Nara Studio"
            required
            value={client}
            onChange={(e) => setClient(e.target.value)}
          />
          <Field
            id="nominal"
            label="Sisa pelunasan (Rp)"
            required
            inputMode="numeric"
            placeholder="0"
            className="tabular-nums"
            value={nominal ? new Intl.NumberFormat("id-ID").format(price) : ""}
            onChange={(e) => setNominal(e.target.value.replace(/\D/g, "").slice(0, 12))}
          />
          <hr className="border-border" />
          <p aria-live="polite" className="text-sm text-muted">{!files.length ? "Pilih setidaknya satu file karya." : !nama.trim() ? "Isi nama proyek untuk melanjutkan." : !client.trim() ? "Isi nama klien untuk melanjutkan." : !price ? "Masukkan sisa pelunasan lebih dari Rp0." : "Portal lokal dapat dibuka di browser ini."}</p>
          <Button variant="ink" size="lg" className="w-full" type="submit" disabled={busy || !canSubmit}>
            {busy ? "Menyiapkan preview…" : "Buat tautan portal"}
          </Button>
          <p className="text-center text-[11px] text-muted">
            {feePercent === 0 ? "Tanpa potongan platform untuk paket Pro." : `Potongan platform ${feePercent}% saat pelunasan.`}
          </p>
        </Panel>
      </form>
    </div>
  );
}
