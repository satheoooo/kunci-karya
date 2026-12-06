import { useNavigate, useParams } from "react-router-dom";
import { Badge } from "../components/badge";
import { Button } from "../components/button";
import { deleteProject, getProject, statusLabel } from "../lib/mock";
import { formatIDR } from "../lib/utils";

/** Halaman 05a/b Figma — konfirmasi hapus proyek (sisi pekerja). */
export default function DeleteProject() {
  const { id = "p1" } = useParams();
  const navigate = useNavigate();
  const project = getProject(id) ?? getProject("p1");

  if (!project) {
    return (
      <div className="mx-auto flex max-w-[720px] flex-col gap-4">
        <h1 className="text-[40px] font-bold tracking-[-0.03em]">Proyek tidak ditemukan.</h1>
        <p className="text-sm text-muted">Proyek mungkin sudah dihapus sebelumnya.</p>
        <Button variant="outline" onClick={() => navigate("/")}>
          Kembali ke dashboard
        </Button>
      </div>
    );
  }

  function confirmDelete() {
    if (!project) return;
    deleteProject(project.id);
    navigate("/", { replace: true });
  }

  return (
    <div className="mx-auto flex max-w-[720px] flex-col gap-6">
      <div className="flex flex-col gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">KONFIRMASI PENGHAPUSAN</p>
        <h1 className="text-[40px] font-bold tracking-[-0.03em]">Hapus proyek ini?</h1>
        <p className="text-sm text-muted">Pastikan kamu memilih proyek yang benar.</p>
      </div>

      <div className="flex flex-col gap-2 rounded-card bg-surface p-6">
        <div className="flex items-center gap-3">
          <Badge tone={project.status === "lunas" ? "paid" : "locked"}>{statusLabel[project.status]}</Badge>
          <span className="text-lg font-bold">{formatIDR(project.price)}</span>
        </div>
        <p className="text-xl font-bold">{project.name}</p>
        <p className="text-sm text-muted">
          {project.category} · {project.files} berkas
        </p>
      </div>

      <div className="flex flex-col gap-1 rounded-card bg-status-locked p-6 text-status-locked-ink">
        <p className="font-semibold">Link portal akan dinonaktifkan.</p>
        <p className="text-sm">Client tidak lagi dapat mengakses preview dan file proyek. Tindakan ini tidak dapat dibatalkan.</p>
      </div>

      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={() => navigate("/")}>
          Batal
        </Button>
        <Button variant="ink" onClick={confirmDelete}>
          Ya, Hapus Proyek
        </Button>
      </div>
    </div>
  );
}
