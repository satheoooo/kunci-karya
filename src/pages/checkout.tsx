import { useEffect, useState } from "react";
import { Link, Navigate, useOutletContext } from "react-router-dom";
import { Button } from "../components/button";
import { ApiError, openCheckout } from "../lib/api";
import { formatIDR } from "../lib/utils";
import type { PortalInfo } from "../types";

export default function Checkout() {
  const portal = useOutletContext<PortalInfo>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const path = `/p/${portal.slug}`;

  useEffect(() => {
    function resume(event: PageTransitionEvent) {
      if (event.persisted) window.location.reload();
    }
    window.addEventListener("pageshow", resume);
    return () => window.removeEventListener("pageshow", resume);
  }, []);

  if (portal.demo || !portal.files.length) return <Navigate to={path} replace />;
  if (portal.paid) return <Navigate to={path + "/sukses"} replace />;

  async function pay() {
    setBusy(true);
    setError("");
    try {
      await openCheckout(portal.slug);
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 409) {
        window.location.reload();
        return;
      }
      setError(cause instanceof ApiError && cause.status === 503
        ? "Pembayaran belum tersedia. Hubungi pemilik karya."
        : "Halaman pembayaran belum bisa dibuka. Coba lagi atau periksa status pembayaran.");
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-6">
      <Link to={path} className="inline-flex min-h-11 items-center self-start text-sm font-semibold">← Kembali ke portal</Link>
      <h1 className="text-3xl font-bold tracking-[-0.03em]">Konfirmasi pelunasan</h1>
      <div className="flex flex-col gap-5 rounded-lg bg-surface p-6 sm:p-8">
        <div>
          <h2 className="text-xl font-semibold break-words">{portal.name}</h2>
          <p className="mt-1 text-sm text-muted">{portal.files.length} file asli</p>
        </div>
        <div className="border-t border-border pt-5">
          <p className="text-sm text-muted">Total yang perlu dibayar</p>
          <p className="text-3xl font-bold tabular-nums">{formatIDR(portal.price)}</p>
        </div>
        <p className="text-sm leading-6 text-muted">Pilih QRIS atau Virtual Account di Midtrans. File asli terbuka setelah pembayaran terverifikasi.</p>
        {error && <p role="alert" className="text-sm text-status-locked-ink">{error}</p>}
        <Button variant="lime" size="lg" onClick={pay} disabled={busy}>{busy ? "Membuka Midtrans…" : "Lanjut ke Midtrans"}</Button>
        <button className="min-h-11 cursor-pointer text-sm font-semibold underline underline-offset-4"
          onClick={() => window.location.reload()}>Periksa status pembayaran</button>
      </div>
    </div>
  );
}
