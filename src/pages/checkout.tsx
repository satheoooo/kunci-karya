import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Badge } from "../components/badge";
import { Button, buttonClasses } from "../components/button";
import { cn, formatIDR } from "../lib/utils";
import { getPortal, markPaid } from "../lib/mock";

type Method = "qris" | "va";

const vaNumber = "8808 0812 3456 7890";

const steps: Record<Method, string[]> = {
  qris: [
    "Buka aplikasi pembayaran (GoPay, OVO, DANA, ShopeePay, atau m-banking).",
    "Pilih menu Scan QR / Bayar QRIS.",
    "Arahkan kamera ke kode QR — nominal otomatis terisi.",
    "Konfirmasi dan selesaikan pembayaran.",
  ],
  va: [
    "Buka m-banking atau ATM — dari bank apa saja.",
    "Pilih menu Transfer → Virtual Account.",
    "Masukkan nomor VA di atas, pastikan nama penerima KunciKarya.",
    "Cek nominal, konfirmasi, lalu simpan bukti transfer.",
  ],
};

/** Halaman 04 Figma — pembayaran QRIS / Virtual Account. */
export default function Checkout() {
  const { token = "" } = useParams();
  const navigate = useNavigate();
  const [method, setMethod] = useState<Method>("qris");
  const [copied, setCopied] = useState(false);

  const portal = getPortal(token);
  if (!portal) {
    return (
      <div className="mx-auto flex max-w-[720px] flex-col gap-4">
        <h1 className="text-[40px] font-bold tracking-[-0.03em]">Pembayaran tidak tersedia.</h1>
        <p className="text-sm text-muted">Link portal tidak dikenal atau sudah dinonaktifkan.</p>
        <Link to="/" className={buttonClasses("outline", "md") + " w-fit"}>
          Kembali ke beranda
        </Link>
      </div>
    );
  }

  // ponytail: QR statis dari qrserver berisi ringkasan tagihan — ganti QR dinamis
  // (payload Midtrans/Xendit + nominal asli) saat backend jalan.
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=0&data=${encodeURIComponent(
    `KUNCIKARYA|${portal.slug}|${formatIDR(portal.price)}`,
  )}`;

  async function copyVA() {
    try {
      await navigator.clipboard.writeText(vaNumber.replace(/\s/g, ""));
    } catch {
      // Clipboard ditolak — abaikan.
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="mx-auto flex max-w-[900px] flex-col gap-8">
      <div className="flex flex-col gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">PEMBAYARAN · AMAN</p>
        <h1 className="text-[40px] font-bold leading-[1.05] tracking-[-0.03em]">Selesaikan pelunasan</h1>
        <p className="text-[15px] text-muted">
          {portal.name} · {formatIDR(portal.price)}
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-6">
          {/* Pilih metode */}
          <div className="flex flex-col gap-3">
            <p className="text-xs font-medium">Metode pembayaran</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  { key: "qris", label: "QRIS", desc: "Semua e-wallet & mobile banking" },
                  { key: "va", label: "Virtual Account", desc: "Transfer bank, verifikasi otomatis" },
                ] as const
              ).map((m) => (
                <label
                  key={m.key}
                  className={cn(
                    "flex cursor-pointer flex-col gap-1 rounded-card border p-5 transition-apple",
                    method === m.key ? "border-ink bg-canvas" : "border-border bg-canvas hover:bg-surface",
                  )}
                >
                  <span className="flex items-center gap-2 font-semibold">
                    <input
                      type="radio"
                      name="metode"
                      value={m.key}
                      checked={method === m.key}
                      onChange={() => setMethod(m.key)}
                      className="accent-ink"
                    />
                    {m.label}
                  </span>
                  <span className="text-xs text-muted">{m.desc}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Detail metode */}
          <div className="flex flex-col items-center gap-4 rounded-lg bg-surface p-8">
            {method === "qris" ? (
              <>
                <div className="rounded-card bg-canvas p-4">
                  <img src={qrSrc} alt="Kode QR pembayaran QRIS" className="size-52" />
                </div>
                <p className="text-sm text-muted">Scan pakai aplikasi pembayaran apa pun.</p>
              </>
            ) : (
              <>
                <p className="text-xs font-medium text-muted">Nomor Virtual Account</p>
                <p className="text-[28px] font-bold tracking-wider">{vaNumber}</p>
                <Button variant="outline" size="sm" onClick={copyVA}>
                  {copied ? "Tersalin!" : "Salin Nomor"}
                  <span aria-live="polite" className="sr-only">
                    {copied ? "Nomor tersalin" : ""}
                  </span>
                </Button>
                <p className="text-xs text-muted">a.n. KunciKarya · BCA Virtual Account</p>
              </>
            )}
          </div>

          {/* Langkah pembayaran */}
          <div className="flex flex-col gap-3">
            <p className="text-xs font-medium">Langkah pembayaran</p>
            <ol className="flex flex-col gap-2.5">
              {steps[method].map((s, i) => (
                <li key={s} className="flex items-start gap-3 text-sm text-muted">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border border-border bg-canvas text-[11px] font-semibold text-ink"
                  >
                    {i + 1}
                  </span>
                  {s}
                </li>
              ))}
            </ol>
            {method === "va" && (
              <p className="text-xs text-muted">
                Nomor VA bisa dibayar dari bank mana pun (BCA, Mandiri, BNI, BRI, dll.) — nama penerima
                tetap tampil KunciKarya.
              </p>
            )}
          </div>
        </div>

        {/* Ringkasan */}
        <aside className="flex flex-col gap-4 self-start rounded-lg bg-surface p-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">RINGKASAN</p>
          <div className="flex justify-between text-sm">
            <span className="text-muted">Pelunasan</span>
            <span className="font-medium">{formatIDR(portal.price)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted">Jumlah file</span>
            <span className="font-medium">{portal.files.length} file</span>
          </div>
          <hr className="border-border" />
          <div className="flex items-baseline justify-between">
            <span className="font-semibold">Total</span>
            <span className="text-2xl font-bold">{formatIDR(portal.price)}</span>
          </div>
          <Badge tone="locked">Menunggu pembayaran</Badge>
          <Button
            variant="ink"
            size="lg"
            className="w-full"
            onClick={() => {
              // ponytail: simulasi webhook gateway — versi asli menunggu callback pembayaran.
              markPaid(token);
              navigate(`/p/${token}/sukses`);
            }}
          >
            Saya Sudah Bayar
          </Button>
          {/* ponytail: tombol simulasi — versi asli membuka status dari webhook gateway. */}
          <p className="text-[11px] text-muted">File HD terbuka otomatis begitu pembayaran terverifikasi.</p>
        </aside>
      </div>
    </div>
  );
}
