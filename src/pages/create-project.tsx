import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/button";
import { Field } from "../components/field";
import { Panel } from "../components/card";
import { addProject, savePreviews } from "../lib/mock";
import { feePercent } from "../lib/account";
import { filesToPreviews } from "../lib/preview";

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
  const [watermark, setWatermark] = useState(true);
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
    setFiles((prev) => [...prev, ...copies]);
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) {
      if (!files.length) inputRef.current?.focus();
      return;
    }
    // ponytail: belum upload ke R2 — file hanya nama + thumbnail preview; kirim ke API saat backend jalan.
    const p = addProject({
      name: nama.trim(),
      client: client.trim(),
      price,
      files: files.length,
      status: "terkunci",
      category: "Lainnya",
    });
    savePreviews(p.slug, await filesToPreviews(files));
    navigate(`/proyek/${p.id}/bagikan`);
  }

  return (
    <div className="mx-auto flex max-w-[1100px] flex-col gap-10">
      <div className="text-sm font-medium text-muted">
        <Steps active={1} />
      </div>

      <div className="flex flex-col gap-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">PROYEK BARU / 01</p>
        <h1 className="text-[44px] font-bold leading-[1.05] tracking-[-0.03em]">Karya selesai Saatnya mengunci.</h1>
        <p className="max-w-[640px] text-[15px] text-muted">
          Bagian preview dengan tenang. File HD hanya terbuka setelah pelunasan.
        </p>
      </div>

      <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_420px]">
        {/* Kolom kiri: file karya */}
        <section className="flex flex-col gap-6">
          <h2 className="text-[22px] font-semibold">File karya</h2>

          <label
            htmlFor="file"
            className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-card border border-dashed border-border bg-canvas px-6 py-16 text-center transition-colors hover:bg-surface"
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
              accept="image/jpeg,image/png,application/pdf,video/mp4"
              className="sr-only"
              onChange={(e) => {
                addFiles(e.target.files);
                e.target.value = ""; // izinkan pilih file yang sama lagi
              }}
            />
          </label>

          {files.length > 0 ? (
            <>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold">{files.length} file diunggah</span>
                <span className="text-status-paid-ink">Semua tersimpan</span>
              </div>

              <ul className="divide-y divide-border rounded-card border border-border">
                {files.map((f, i) => (
                  <li key={`${f.name}-${i}`} className="flex items-center gap-4 px-5 py-4">
                    <span className="grid size-10 place-items-center rounded-lg bg-surface text-muted" aria-hidden="true">
                      ▦
                    </span>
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
            <p className="text-xs text-muted">Belum ada file — daftar muncul setelah kamu memilih file.</p>
          )}

          <div className="flex items-center justify-between gap-4 rounded-card border border-border p-5">
            <div>
              <p className="text-sm font-semibold">Aktifkan Auto-Watermark untuk Preview</p>
              <p className="text-xs text-muted">File asli tetap utuh, preview lebih terlindungi.</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={watermark}
              aria-label="Auto-Watermark"
              onClick={() => setWatermark((w) => !w)}
              className={
                "flex h-7 w-12 items-center rounded-pill p-1 transition-colors " +
                (watermark ? "justify-end bg-accent-lime" : "justify-start bg-border")
              }
            >
              <span className="block size-5 rounded-full bg-ink" />
            </button>
          </div>
        </section>

        {/* Kolom kanan: detail & pembayaran */}
        <Panel className="flex flex-col gap-5 self-start">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <LockIcon /> Detail & pembayaran
          </h2>
          <Field
            id="nama"
            label="Nama Projek"
            placeholder="mis. Foto Katalog — Koleksi Raya"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
          />
          <Field
            id="client"
            label="Nama Client"
            placeholder="mis. Rina — Nara Studio"
            value={client}
            onChange={(e) => setClient(e.target.value)}
          />
          <Field
            id="nominal"
            label="Nominal Pelunasan"
            emphasized
            inputMode="numeric"
            placeholder="mis. 2.500.000"
            value={nominal ? "Rp" + new Intl.NumberFormat("id-ID").format(price) : ""}
            onChange={(e) => setNominal(e.target.value.replace(/\D/g, "").slice(0, 12))}
          />
          <hr className="border-border" />
          <p className="flex items-start gap-2 text-xs text-muted">
            <LockIcon className="mt-0.5 size-4 shrink-0" />
            File HD tersimpan di storage privat dan otomatis terbuka setelah client membayar via QRIS / VA.
          </p>
          <Button variant="ink" size="lg" className="w-full" type="submit" disabled={!canSubmit}>
            Kunci File & Buat Link Portal
          </Button>
          <p className="text-center text-[11px] text-muted">
            {feePercent === 0 ? "Tanpa potongan platform untuk paket Pro." : `Potongan platform ${feePercent}% saat pelunasan.`}
          </p>
        </Panel>
      </form>
    </div>
  );
}
