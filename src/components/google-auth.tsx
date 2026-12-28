import { useSearchParams } from "react-router-dom";
import { buttonClasses } from "./button";

const messages = new Map([
  ["existing", "Email ini sudah terdaftar. Masuk dengan kata sandi, lalu hubungkan Google di Pengaturan → Profil."],
  ["unverified", "Gunakan akun Google dengan email yang sudah diverifikasi."],
  ["cancelled", "Proses dibatalkan. Kamu bisa mencoba lagi kapan saja."],
  ["mismatch", "Pilih akun Google dengan email terverifikasi yang sama dengan email KunciKarya."],
  ["conflict", "Akun Google sudah terhubung. Periksa akun yang kamu pilih."],
  ["failed", "Sesi Google berakhir atau koneksi gagal. Silakan coba lagi."],
]);

export function GoogleAuth({ link = false }: { link?: boolean }) {
  const [params] = useSearchParams();
  const code = params.get("google");
  const message = code === "unavailable"
    ? link ? "Koneksi Google belum tersedia." : "Login Google belum tersedia. Gunakan email dan kata sandi."
    : messages.get(code ?? "");
  return (
    <div className="flex flex-col gap-3">
      <a className={buttonClasses("outline", "lg") + (link ? " max-sm:px-3 sm:self-start" : "")}
        href={link ? "/api/auth/google/link" : "/api/auth/google/redirect"}>
        <img src="/google-g.png" width={20} height={20} alt="" />
        {link ? "Hubungkan Google" : "Lanjutkan dengan Google"}
      </a>
      {message && <p role="status" className="text-sm text-muted">{message}</p>}
    </div>
  );
}
