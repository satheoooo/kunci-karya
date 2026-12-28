import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "../components/button";
import { Field } from "../components/field";
import { GoogleAuth } from "../components/google-auth";
import { Logo } from "../components/logo";
import { ApiError, signIn } from "../lib/api";

function authMessage(error: unknown, register: boolean) {
  if (error instanceof ApiError) {
    if (error.status === 429) return "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.";
    if (error.status === 419) return "Sesi formulir berakhir. Coba kirim lagi.";
    if (error.status === 422 || error.status === 401) {
      return register
        ? "Periksa data pendaftaran. Jika email sudah terdaftar, pilih Masuk."
        : "Email atau kata sandi salah. Periksa keduanya lalu coba lagi.";
    }
  }
  return "Gagal terhubung ke KunciKarya. Periksa koneksi dan coba lagi.";
}

export default function Login({ register = false }: { register?: boolean }) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = register ? String(data.get("name")).trim() : undefined;
    if (name === "") {
      setError("Isi nama yang akan ditampilkan di ruang kerja.");
      form.querySelector<HTMLInputElement>("#name")?.focus();
      return;
    }

    setBusy(true);
    setError("");
    try {
      await signIn(String(data.get("email")).trim(), String(data.get("password")), name);
      const from = state?.from;
      navigate(typeof from === "string" && /^\/(proyek\/|pendapatan$|pengaturan$)/.test(from) ? from : "/", { replace: true });
    } catch (cause) {
      setError(authMessage(cause, register));
      form.querySelector<HTMLInputElement>("#email")?.focus();
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <title>{register ? "Buat akun | KunciKarya" : "Masuk | KunciKarya"}</title>
      <div className="m-5 hidden grid-rows-[auto_1fr_auto] gap-6 rounded-lg bg-surface p-12 lg:grid">
        <Logo />
        <div className="relative">
          <img src="/logo-icon.svg" alt="" width={480} height={480}
            className="absolute inset-0 size-full object-contain mix-blend-multiply" />
        </div>
        <p className="relative text-[clamp(2rem,3.6vw,4rem)] leading-[1.08] font-bold tracking-[-0.04em]">
          Fokus berkarya.<br />Bayaran terjaga.
        </p>
      </div>

      <div className="mx-auto flex w-full max-w-[460px] flex-col justify-center gap-5 px-6 py-8">
        <Logo className="lg:hidden" />
        <div>
          <h1 className="text-3xl font-bold tracking-[-0.03em] text-balance sm:text-[38px]">
            {register ? "Buat akun" : "Masuk ke ruang kerja"}
          </h1>
          <p className="mt-3 text-[15px] leading-6 text-muted">
            {register ? "Nama profilmu akan terlihat di portal klien." : "Kelola proyek dan pantau pelunasan klien."}
          </p>
        </div>
        <GoogleAuth />
        <div className="flex items-center gap-3 text-sm text-muted">
          <span className="h-px flex-1 bg-border" />atau dengan email<span className="h-px flex-1 bg-border" />
        </div>
        <form onSubmit={submit} className="flex flex-col gap-5" aria-busy={busy}>
          {register && <Field id="name" label="Nama lengkap" autoComplete="name" required maxLength={255} />}
          <Field id="email" label="Email" type="email" autoComplete="email" spellCheck={false} required maxLength={255} />
          <div className="relative">
            <Field
              id="password" label="Kata sandi" type={visible ? "text" : "password"}
              autoComplete={register ? "new-password" : "current-password"} required
              minLength={register ? 12 : undefined} maxLength={128} className="pr-32"
              hint={register ? "Gunakan setidaknya 12 karakter." : undefined}
            />
            <button type="button" aria-controls="password" onClick={() => setVisible(!visible)}
              className="absolute top-7 right-2 min-h-11 cursor-pointer rounded-card px-2 text-sm font-medium text-muted hover:text-ink hover:underline">
              {visible ? "Sembunyikan" : "Tampilkan"}
            </button>
          </div>
          {error && <p role="alert" className="text-sm text-status-locked-ink">{error}</p>}
          <Button type="submit" variant="lime" size="lg" disabled={busy} className="mt-2">
            {busy ? "Memproses…" : register ? "Buat akun" : "Masuk"}
          </Button>
        </form>
        <p className="text-center text-sm text-muted">
          {register ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
          <Link className="inline-flex min-h-11 items-center font-semibold text-ink underline underline-offset-4 hover:decoration-2"
            state={state} to={register ? "/login" : "/daftar"}>
            {register ? "Masuk" : "Buat akun"}
          </Link>
        </p>
      </div>
    </main>
  );
}
