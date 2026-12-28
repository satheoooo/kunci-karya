import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { GoogleAuth } from "../components/google-auth";
import type { User } from "../lib/api";
import { buttonClasses } from "../components/button";
import { Card } from "../components/card";
import { saveSettings, useSettings } from "../lib/settings";

/** Halaman 09 Figma — Pengaturan pekerja: profil, rekening payout, pengaturan watermark. */
export default function Settings() {
  const user = useOutletContext<User>();
  const saved = useSettings();
  const [activeTab, setActiveTab] = useState<"profil" | "rekening" | "watermark">("profil");
  const [name, setName] = useState(saved.name);
  const [avatarUrl, setAvatarUrl] = useState(saved.avatar);
  const [bankName, setBankName] = useState(saved.bankName);
  const [accountNumber, setAccountNumber] = useState(saved.accountNumber);
  const [accountName, setAccountName] = useState(saved.accountName);
  const [watermarkEnabled, setWatermarkEnabled] = useState(saved.watermarkEnabled);
  const [watermarkOpacity, setWatermarkOpacity] = useState(saved.watermarkOpacity);
  const [savedTab, setSavedTab] = useState<"profil" | "rekening" | "watermark" | null>(null);

  const flash = (tab: "profil" | "rekening" | "watermark") => {
    setSavedTab(tab);
    setTimeout(() => setSavedTab(null), 2500);
  };
  const toastLabel: Record<NonNullable<typeof savedTab>, string> = {
    profil: "Perubahan profil disimpan",
    rekening: "Rekening payout disimpan",
    watermark: "Pengaturan watermark disimpan",
  };

  return (
    <div className="mx-auto flex max-w-[900px] flex-col gap-10">
      {/* Toast simpan — di atas, hilang sendiri */}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-6 z-50 flex justify-center px-4">
        {savedTab && (
          <div
            role="status"
            className="pointer-events-auto flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-canvas shadow-lg"
          >
            <span aria-hidden="true">✓</span>
            {toastLabel[savedTab]}
          </div>
        )}
      </div>
      {/* Header */}
      <div className="flex flex-col gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">PENGATURAN</p>
        <h1 className="text-[40px] font-bold leading-[1.05] tracking-[-0.03em]">Pengaturan akun</h1>
        <p className="text-[15px] text-muted">Kelola profil, rekening payout, dan preferensi watermark.</p>
      </div>

      {/* Tab Nav */}
      <div className="flex gap-1 rounded-lg bg-surface p-1" role="tablist" aria-label="Pengaturan">
        {[
          { id: "profil", label: "Profil" },
          { id: "rekening", label: "Rekening Payout" },
          { id: "watermark", label: "Watermark" },
        ].map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            id={`tab-${tab.id}`}
            onClick={() => {
              setActiveTab(tab.id as typeof activeTab);
              setSavedTab(null);
            }}
            className={`flex-1 py-2.5 px-4 text-sm font-medium rounded-md transition-colors ${
              activeTab === tab.id
                ? "bg-canvas text-ink shadow-sm"
                : "text-muted hover:text-ink"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Panel Profil */}
      <div role="tabpanel" id="panel-profil" aria-labelledby="tab-profil" hidden={activeTab !== "profil"} className="flex flex-col gap-6">
        <Card className="flex flex-col gap-6 p-6 sm:p-8">
          <h2 className="text-[22px] font-semibold tracking-[-0.02em]">Profil pekerja</h2>
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
            <div className="relative">
              {avatarUrl ? <img
                src={avatarUrl}
                alt={`Foto profil ${name}`}
                width={96}
                height={96}
                className="size-24 rounded-full object-cover object-[90%_50%] border border-border"
              /> : <span className="grid size-24 place-items-center rounded-full bg-surface text-3xl font-semibold">{name.charAt(0).toUpperCase()}</span>}
              <label
                htmlFor="avatar-upload"
                className="absolute bottom-0 right-0 size-11 rounded-full bg-accent-lime flex items-center justify-center cursor-pointer hover:opacity-90 transition-opacity focus-within:ring-2 focus-within:ring-ink"
              >
                <input
                  id="avatar-upload"
                  aria-label="Ganti foto profil"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    // ponytail: baca jadi dataURL dan simpan ke localStorage (mock);
                    // ganti ke upload R2 + URL backend saat tersambung.
                    const reader = new FileReader();
                    reader.onload = () => {
                      const url = String(reader.result);
                      setAvatarUrl(url);
                      saveSettings({ avatar: url });
                      flash("profil");
                    };
                    reader.readAsDataURL(file);
                  }}
                />
                <span className="size-5 text-ink" aria-hidden="true">
                  <CameraIcon />
                </span>
              </label>
            </div>
            <div className="flex w-full min-w-0 flex-col gap-4 sm:flex-1">
              <div>
                <label htmlFor="name" className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-muted mb-1">
                  Nama lengkap
                </label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-14 rounded-lg border border-border bg-canvas px-4 text-base placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-ink"
                  placeholder="Nama Anda"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  saveSettings({ name });
                  flash("profil");
                }}
                className={buttonClasses("ink", "md") + " w-fit"}
              >
                Simpan perubahan
              </button>
            </div>
          </div>
        </Card>
        <Card className="flex flex-col gap-4 p-6 sm:p-8">
          <h2 className="text-[22px] font-semibold tracking-[-0.02em]">Masuk dengan Google</h2>
          <p className="text-sm text-muted [overflow-wrap:anywhere]">
            {user.google_connected
              ? <>Google terhubung ke akun KunciKarya <strong className="text-ink">{user.email}</strong>.</>
              : <>Pilih akun Google dengan alamat <strong className="text-ink">{user.email}</strong>. Kamu tetap bisa masuk dengan kata sandi.</>}
          </p>
          {!user.google_connected && <GoogleAuth link />}
        </Card>
      </div>

      {/* Panel Rekening */}
      <div role="tabpanel" id="panel-rekening" aria-labelledby="tab-rekening" hidden={activeTab !== "rekening"} className="flex flex-col gap-6">
        <Card className="flex flex-col gap-6 p-8">
          <h2 className="text-[22px] font-semibold tracking-[-0.02em]">Rekening payout</h2>
          <p className="text-sm text-muted">
            Dana payout akan ditransfer ke rekening ini 1×24 jam setelah proyek lunas.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="bank-name" className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-muted mb-1">
                Nama bank
              </label>
              <select
                id="bank-name"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full h-14 rounded-lg border border-border bg-canvas px-4 text-base focus:outline-none focus:ring-2 focus:ring-ink"
              >
                <option value="BCA">BCA</option>
                <option value="BNI">BNI</option>
                <option value="BRI">BRI</option>
                <option value="Mandiri">Mandiri</option>
                <option value="CIMB Niaga">CIMB Niaga</option>
                <option value="Permata">Permata</option>
                <option value="Danamon">Danamon</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
            <div>
              <label htmlFor="account-number" className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-muted mb-1">
                Nomor rekening
              </label>
              <input
                id="account-number"
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                className="w-full h-14 rounded-lg border border-border bg-canvas px-4 text-base placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-ink"
                placeholder="0812 3456 789"
              />
            </div>
            <div>
              <label htmlFor="account-name" className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-muted mb-1">
                Atas nama
              </label>
              <input
                id="account-name"
                type="text"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                className="w-full h-14 rounded-lg border border-border bg-canvas px-4 text-base placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-ink"
                placeholder="Nama pemilik rekening"
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              saveSettings({ bankName, accountNumber, accountName });
              flash("rekening");
            }}
            className={buttonClasses("ink", "md") + " w-fit"}
          >
            Simpan perubahan
          </button>
        </Card>
      </div>

      {/* Panel Watermark */}
      <div role="tabpanel" id="panel-watermark" aria-labelledby="tab-watermark" hidden={activeTab !== "watermark"} className="flex flex-col gap-6">
        <Card className="flex flex-col gap-6 p-8">
          <h2 className="text-[22px] font-semibold tracking-[-0.02em]">Pengaturan watermark</h2>
          <p className="text-sm text-muted">
            Watermark diterapkan otomatis pada preview di portal klien. File HD asli tidak terkena watermark.
          </p>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Aktifkan watermark</p>
              <p className="text-sm text-muted">Logo KunciKarya di tengah preview</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={watermarkEnabled}
                onChange={(e) => setWatermarkEnabled(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 rounded-pill bg-border peer-checked:bg-accent-lime transition-colors" aria-hidden="true"></div>
              <div className="absolute left-0.5 top-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-transform peer-checked:translate-x-5" aria-hidden="true"></div>
            </label>
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Opasitas watermark</p>
                <p className="text-sm text-muted">Semakin tinggi semakin terlihat · pratinjau di portal klien ikut berubah</p>
              </div>
              <span className="text-sm font-mono text-ink">{watermarkOpacity}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={watermarkOpacity}
              onChange={(e) => setWatermarkOpacity(Number(e.target.value))}
              className="h-2 bg-border rounded-full appearance-none accent-accent-lime [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-ink"
            />
          </div>
          <button
            type="button"
            disabled={!watermarkEnabled}
            onClick={() => {
              saveSettings({ watermarkEnabled, watermarkOpacity });
              flash("watermark");
            }}
            className={buttonClasses(watermarkEnabled ? "ink" : "outline", "md") + " w-fit"}
          >
            Simpan perubahan
          </button>
        </Card>
      </div>
    </div>
  );
}

function CameraIcon() {
  return (
    <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  );
}
