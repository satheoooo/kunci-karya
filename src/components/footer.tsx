import { Link } from "react-router-dom";
import { Logo } from "./logo";

const links = ["Pusat Bantuan", "Kebijakan Privasi", "Syarat & Ketentuan"];

interface FooterProps {
  /** Baris kanan bawah. Pekerja vs klien beda teks (sesuai Figma). */
  note?: string;
}

/** Footer band abu `#F7F7F5` — dipakai semua halaman. */
export function Footer({ note = "Karya tetap milikmu. File HD terbuka hanya setelah pembayaran lunas." }: FooterProps) {
  return (
    <footer className="bg-surface">
      <div className="mx-auto w-full max-w-[1312px] px-6 py-10 md:px-16 md:py-16">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
          <div className="flex flex-col gap-2">
            <Logo height={22} />
            <p className="text-sm text-muted">Fokus berkarya. Bayaran terjaga.</p>
          </div>
          <nav aria-label="Tautan footer" className="flex flex-wrap gap-x-10 gap-y-2 text-sm font-medium">
            {links.map((l) => (
              <Link key={l} to="#" className="text-ink hover:underline">
                {l}
              </Link>
            ))}
          </nav>
        </div>
        <hr className="my-8 border-border" />
        <div className="flex flex-col justify-between gap-2 text-[13px] text-muted md:flex-row">
          <p>© 2026 KunciKarya. Hak cipta dilindungi.</p>
          <p>{note}</p>
        </div>
      </div>
    </footer>
  );
}
