import { Link, NavLink, Outlet, useLocation, useOutletContext, useParams } from "react-router-dom";
import { Badge } from "./badge";
import { buttonClasses } from "./button";
import { Footer } from "./footer";
import type { PortalInfo } from "../types";
import { useSettings } from "../lib/settings";
import { Logo } from "./logo";
import { useEffect, useState } from "react";
import { api, ApiError, loadPortal } from "../lib/api";

/** Hanya rute yang benar-benar ada. */
const links = [
  { label: "Proyek", to: "/" },
  { label: "Pendapatan", to: "/pendapatan" },
  { label: "Pengaturan", to: "/pengaturan" },
] as const;

/**
 * Layout SISI PEKERJA. Header: logo + nav Proyek/Pendapatan/Pengaturan + CTA +
 * avatar (sesuai Figma 01). Akses ke portal klien SENGAJA tidak ada di sini —
 * halaman kerja hanya menautkan ke rute kerja (`/onboarding`, `/proyek/:id/...`).
 */
export function AppLayout() {
  const user = useOutletContext();
  const { name, avatar } = useSettings();
  const [logout, setLogout] = useState<"idle" | "busy" | "error">("idle");

  async function signOut() {
    setLogout("busy");
    try {
      await api("/auth/logout", { method: "POST" });
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401)) {
        setLogout("error");
        return;
      }
    }
    window.location.replace("/login");
  }
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-border">
        <div className="mx-auto flex min-h-20 w-full max-w-[1312px] flex-wrap items-center justify-between gap-3 px-5 py-3 md:min-h-[100px]">
          <Link to="/" aria-label="KunciKarya — beranda pekerja">
            <Logo />
          </Link>

          <nav aria-label="Navigasi utama" className="order-last flex w-full items-center justify-between gap-3 md:order-none md:w-auto md:gap-6">
            {links.map((l) => (
              <NavLink
                key={l.label}
                to={l.to}
                end
                className={({ isActive }) =>
                  isActive
                    ? "py-3 text-sm font-semibold text-ink"
                    : "py-3 text-sm text-muted hover:text-ink"
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <Link to="/proyek/baru" className={buttonClasses("ink", "md") + " max-lg:hidden"}>
              + Buat Proyek Baru
            </Link>
            <Link to="/pengaturan" aria-label="Buka pengaturan profil" className="hidden md:block">
              {avatar ? <img
                src={avatar}
                alt={`Foto profil ${name}`}
                width={48}
                height={48}
                className="size-12 rounded-full object-cover object-[90%_50%] border border-border"
              /> : <span className="grid size-11 place-items-center rounded-full bg-surface font-semibold">{name.charAt(0).toUpperCase()}</span>}
            </Link>
            <button type="button" onClick={signOut} disabled={logout === "busy"}
              className="min-h-11 cursor-pointer text-sm font-medium hover:underline disabled:cursor-wait">
              {logout === "busy" ? "Keluar…" : "Keluar"}
            </button>
          </div>
        </div>
        {logout === "error" && <p role="alert" className="px-5 pb-3 text-center text-sm text-status-locked-ink">Gagal keluar. Periksa koneksi dan coba lagi.</p>}
      </header>

      <main className="mx-auto w-full max-w-[1312px] flex-1 px-6 py-10 md:py-14 lg:px-0">
        <Outlet context={user} />
      </main>

      <Footer />
    </div>
  );
}

/**
 * Layout SISI KLIEN (portal publik). Header hanya logo + status badge — tanpa
 * nav akun. Dipakai untuk semua rute `/p/:token/*`.
 */
export function ClientLayout() {
  const { pathname } = useLocation();
  const { token = "" } = useParams();
  return <PortalLayout key={pathname} token={token} />;
}

function PortalLayout({ token }: { token: string }) {
  const [portal, setPortal] = useState<PortalInfo>();
  const [error, setError] = useState<"missing" | "failed">();
  useEffect(() => {
    const controller = new AbortController();
    loadPortal(token, controller.signal).then(data => {
      if (!controller.signal.aborted) setPortal(data);
    }).catch(cause => {
      if (!controller.signal.aborted) setError(cause instanceof ApiError && cause.status === 404 ? "missing" : "failed");
    });
    return () => controller.abort();
  }, [token]);

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-border">
        <div className="mx-auto flex w-full max-w-[1312px] items-center justify-between gap-3 px-6 py-6 xl:px-0">
          <Logo />
          {portal && <Badge tone={portal.paid ? "paid" : "neutral"}>
            {portal.demo ? "DEMO LOKAL" : portal.paid ? "LUNAS" : "TERKUNCI"}
            {!portal.demo && <span className="hidden sm:inline">{portal.paid ? " · FILE HD TERBUKA" : " · MENUNGGU PELUNASAN"}</span>}
          </Badge>}
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1312px] flex-1 px-6 py-10 lg:px-0">
        {portal ? <Outlet context={portal} /> : error ? (
          <div role="alert" className="mx-auto flex max-w-lg flex-col gap-4">
            <h1 className="text-3xl font-bold">{error === "missing" ? "Portal tidak ditemukan" : "Portal belum bisa dimuat"}</h1>
            <p className="text-muted">{error === "missing" ? "Minta tautan terbaru dari pemilik karya." : "Periksa koneksi lalu muat ulang portal."}</p>
            {error === "failed" && <button className={buttonClasses() + " self-start"} onClick={() => window.location.reload()}>Coba lagi</button>}
          </div>
        ) : <p role="status">Memuat portal…</p>}
      </main>

      <Footer note="Portal privat · Tanpa akun, tanpa kata sandi." />
    </div>
  );
}
