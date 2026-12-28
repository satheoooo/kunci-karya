import { Route, Routes } from "react-router-dom";
import { AppLayout, ClientLayout } from "./components/layout";
import Checkout from "./pages/checkout";
import ClientPortal from "./pages/client-portal";
import CreateProject from "./pages/create-project";
import Dashboard from "./pages/dashboard";
import DeleteProject from "./pages/delete-project";
import EditProject from "./pages/edit-project";
import Income from "./pages/income";
import Revision from "./pages/revision";
import Settings from "./pages/settings";
import SharePortal from "./pages/share-portal";
import Success from "./pages/success";
import WorkerInvoice from "./pages/worker-invoice";
import Login from "./pages/login";
import RequireSession from "./components/require-session";

/**
 * Dua dunia rute yang terpisah:
 * - Sisi PEKERJA: `/`, `/proyek/*` — layout nav akun.
 * - Sisi KLIEN: `/p/:token/*` — layout terkunci, tanpa nav akun.
 * Pekerja tidak pernah ditautkan ke `/p/*` dari dashboard.
 */
export default function App() {
  return (
    <Routes>
      <Route path="login" element={<Login key="login" />} />
      <Route path="daftar" element={<Login key="register" register />} />
      <Route element={<RequireSession />}>
        <Route element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="pendapatan" element={<Income />} />
          <Route path="pengaturan" element={<Settings />} />
          <Route path="proyek/baru" element={<CreateProject />} />
          <Route path="proyek/:id/bagikan" element={<SharePortal />} />
          <Route path="proyek/:id/edit" element={<EditProject />} />
          <Route path="proyek/:id/hapus" element={<DeleteProject />} />
          <Route path="proyek/:id/invoice" element={<WorkerInvoice />} />
        </Route>
      </Route>

      <Route path="p/:token" element={<ClientLayout />}>
        <Route index element={<ClientPortal />} />
        <Route path="bayar" element={<Checkout />} />
        <Route path="sukses" element={<Success />} />
        <Route path="revisi" element={<Revision />} />
      </Route>

      <Route path="*" element={<p className="p-16 text-base">404 — Halaman tidak ditemukan.</p>} />
    </Routes>
  );
}
