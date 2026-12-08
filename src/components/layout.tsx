import { Link, NavLink, Outlet, useLocation, useParams } from "react-router-dom";
import { Badge } from "./badge";
import { buttonClasses } from "./button";
import { Footer } from "./footer";
import { getPortal } from "../lib/mock";
import { useSettings } from "../lib/settings";
import { Logo } from "./logo";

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
  const { name, avatar } = useSettings();
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-border">
        <div className="mx-auto flex h-[119px] w-full max-w-[1312px] items-center justify-between gap-6 px-6 lg:px-0">
          <Link to="/" aria-label="KunciKarya — beranda pekerja">
            <Logo />
          </Link>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-9 md:flex">
            {links.map((l) => (
              <NavLink
                key={l.label}
                to={l.to}
                end
                className={({ isActive }) =>
                  isActive
                    ? "text-sm font-semibold text-ink"
                    : "text-sm font-normal text-muted transition-colors hover:text-ink"
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <Link to="/proyek/baru" className={buttonClasses("ink", "md")}>
              + Buat Proyek Baru
            </Link>
            <Link to="/pengaturan" aria-label="Buka pengaturan profil" className="hidden md:block">
              <img
                src={avatar}
                alt={`Foto profil ${name}`}
                width={48}
                height={48}
                className="size-12 rounded-full object-cover object-[90%_50%] border border-border"
              />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1312px] flex-1 px-6 py-10 md:py-14 lg:px-0">
        <Outlet />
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
  // Badge mengikuti status portal: lunas = file HD terbuka (halaman /sukses selalu lunas).
  const paid = pathname.endsWith("/sukses") || getPortal(token)?.paid === true;

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-border">
        <div className="mx-auto flex w-full max-w-[1312px] items-center justify-between gap-4 px-6 py-6 lg:px-0">
          <Logo />
          <Badge tone={paid ? "paid" : "neutral"}>
            {paid ? "LUNAS · FILE HD TERBUKA" : "TERKUNCI · MENUNGGU PELUNASAN"}
          </Badge>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1312px] flex-1 px-6 py-10 lg:px-0">
        <Outlet />
      </main>

      <Footer note="Portal privat · Tanpa akun, tanpa kata sandi." />
    </div>
  );
}
