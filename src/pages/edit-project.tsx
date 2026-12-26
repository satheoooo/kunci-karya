import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Badge } from "../components/badge";
import { Button, buttonClasses } from "../components/button";
import { Field } from "../components/field";
import { getFileNames, getProject, loadProjectPreviews, savePreviews, statusLabel, updateProject } from "../lib/mock";
import { fileToThumbnail, filesToPreviews } from "../lib/preview";

function formatBytes(n: number): string {
  if (n >= 1_048_576) return `${(n / 1_048_576).toFixed(1).replace(".", ",")} MB`;
  if (n >= 1024) return `${Math.round(n / 1024)} KB`;
  return `${n} B`;
}

/** Halaman 04a/b Figma — edit proyek: detail + kelola file (hapus/tambah gambar). */
export default function EditProject() {
  const { id = "p1" } = useParams();
  const navigate = useNavigate();
  const project = getProject(id);

  // ponytail: file existing mock — nanti dari API. Hapus di sini hanya state lokal.
  const [existing, setExisting] = useState(() => project ? getFileNames(project.slug, project.files).map((name, index) => ({ name, index })) : []);
  const [added, setAdded] = useState<File[]>([]);
  const [replacements, setReplacements] = useState<Record<number, File>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!project) {
    return (
      <div className="mx-auto flex max-w-[720px] flex-col gap-4">
        <h1 className="text-[40px] font-bold tracking-[-0.03em]">Proyek tidak ditemukan.</h1>
        <p className="text-sm text-muted">Proyek mungkin sudah dihapus. Kembali ke dashboard untuk melihat daftar proyek.</p>
        <Link to="/" className={buttonClasses("outline", "md") + " w-fit"}>
          Kembali ke dashboard
        </Link>
      </div>
    );
  }

  function addFiles(list: FileList | null) {
    if (!list?.length) return;
    // Snapshot sinkron: FileList live — input.value di-clear setelah ini, jadi
    // updater React (deferred) harus pakai salinan, bukan FileList aslinya.
    const copies = Array.from(list);
    setAdded((prev) => [...prev, ...copies]);
  }

  const total = existing.length + added.length;

  return (
    <div className="mx-auto flex max-w-[720px] flex-col gap-8">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">KELOLA PROYEK</p>
        <Badge tone={project.status === "lunas" ? "paid" : "locked"}>{statusLabel[project.status]}</Badge>
      </div>

      <div className="flex flex-col gap-2">
        <h1 className="text-[40px] font-bold tracking-[-0.03em]">Edit proyek</h1>
        <p className="text-sm text-muted">Perbarui detail dan file sebelum client melunasi pembayaran.</p>
      </div>

      <form
        className="flex flex-col gap-6"
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          setBusy(true);
          setError("");
          try {
          const fd = new FormData(e.currentTarget);
          const nominal = String(fd.get("nominal") ?? "").replace(/\D/g, "");
          const price = Number(nominal || project.price);
          const previous = await loadProjectPreviews(project.slug);
          const kept: string[] = [];
          for (const f of existing) {
            const replacement = replacements[f.index];
            kept.push(replacement ? await fileToThumbnail(replacement) ?? "" : previous[f.index] ?? "");
          }
          const extra = await filesToPreviews(added);
          await savePreviews(project.slug, [...kept, ...extra]);
          updateProject(project.id, {
            name: String(fd.get("nama") ?? project.name).trim() || project.name,
            client: String(fd.get("client") ?? project.client).trim() || project.client,
            price: price > 0 ? price : project.price,
            files: total,
            fileNames: [...existing.map(f => replacements[f.index]?.name ?? f.name), ...added.map(f => f.name)],
          });
          navigate(`/proyek/${id}/bagikan`);
          } catch {
            setError("File belum tersimpan. Periksa ruang penyimpanan browser lalu coba lagi.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <Field id="nama" label="Nama Proyek" defaultValue={project.name} />
        <Field id="client" label="Nama Client" defaultValue={project.client} />
        <Field
          id="nominal"
          label="Nominal Pelunasan (Rp)"
          defaultValue={`Rp${new Intl.NumberFormat("id-ID").format(project.price)}`}
        />

        {/* Kelola file: daftar muncul hanya saat ada file */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">File karya</h2>
            <span className="text-xs text-muted">{total} file</span>
          </div>

          <label
            htmlFor="tambah-file"
            className="flex cursor-pointer items-center justify-center gap-2 rounded-card border border-dashed border-border px-6 py-5 text-sm font-semibold transition-colors hover:bg-surface"
          >
            + Tambah file
            <input
              id="tambah-file"
              type="file"
              multiple
              accept="image/jpeg,image/png,application/pdf,video/mp4"
              className="sr-only"
              onChange={(e) => {
                addFiles(e.target.files);
                e.target.value = "";
              }}
            />
          </label>

          {total > 0 ? (
            <ul className="divide-y divide-border rounded-card border border-border">
              {existing.map((f) => (
                <li key={f.index} className="flex items-center gap-4 px-5 py-4">
                  <span className="grid size-10 place-items-center rounded-lg bg-surface text-muted" aria-hidden="true">
                    ▦
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{replacements[f.index]?.name ?? f.name}</p>
                    <label className="inline-flex min-h-11 cursor-pointer items-center text-sm underline focus-within:outline-2">
                      Ganti file
                      <input type="file" className="sr-only" accept="image/jpeg,image/png,application/pdf,video/mp4" aria-label={`Ganti ${f.name}`} onChange={e => {
                        const file = e.target.files?.[0];
                        if (file) setReplacements(prev => ({ ...prev, [f.index]: file }));
                      }} />
                    </label>
                  </div>
                  <button
                    type="button"
                    onClick={() => setExisting((prev) => prev.filter((x) => x !== f))}
                    aria-label={`Hapus ${f.name}`}
                    className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-muted hover:text-ink"
                  >
                    ×
                  </button>
                </li>
              ))}
              {added.map((f, i) => (
                <li key={`${f.name}-${i}`} className="flex items-center gap-4 px-5 py-4">
                  <span className="grid size-10 place-items-center rounded-lg bg-surface text-muted" aria-hidden="true">
                    ▦
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{f.name}</p>
                    <p className="text-xs text-status-paid-ink">baru · {formatBytes(f.size)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAdded((prev) => prev.filter((_, x) => x !== i))}
                    aria-label={`Hapus ${f.name}`}
                    className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-muted hover:text-ink"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-xl bg-status-locked p-4 text-sm text-status-locked-ink">
              Semua file dihapus — proyek tidak bisa disimpan tanpa file.
            </p>
          )}
        </section>

        <p className="rounded-xl bg-surface p-4 text-sm text-muted">
          Link portal tetap sama. File HD dan watermark tetap terlindungi sampai pembayaran lunas.
        </p>

        <div className="flex justify-end gap-3">
          {error && <p role="alert">{error}</p>}
          <Button variant="outline" onClick={() => navigate("/")}>
            Batal
          </Button>
          <Button variant="ink" type="submit" disabled={busy || total === 0}>
            {busy ? "Menyimpan…" : "Simpan perubahan"}
          </Button>
        </div>
      </form>
    </div>
  );
}
