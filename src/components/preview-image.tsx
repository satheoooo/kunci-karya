import { useEffect, useState } from "react";
import { useSettings } from "../lib/settings";

interface PreviewImageProps {
  /** Gambar asli (thumbnail file pekerja). Tanpa ini: gambar picsum dari seed. */
  src?: string;
  /** Seed gambar random (picsum) — satu seed = satu gambar tetap. */
  seed?: string;
  className?: string;
  /** Klik gambar → panggil (mis. buka fullscreen). Tanpa ini klik tak berbuat apa-apa. */
  onZoom?: () => void;
}

const LOGO = "/logo-header.svg";

/**
 * Preview klien: gambar picsum di-composite dengan watermark logo KunciKarya
 * lewat canvas → hasil dataURL JPEG resolusi diturunkan (900×600, q 0.72).
 * Opacity & on/off watermark mengikuti pengaturan pekerja (src/lib/settings).
 * "Save image as" menyimpan file yang SUDAH ber-watermark; klik kanan & drag
 * diblokir. ponytail: proteksi level UX, bukan DRM — saat backend jalan,
 * pindahkan komposit ke server (signed URL ber-watermark) supaya file asli
 * tidak pernah dikirim ke browser.
 */
export function PreviewImage({ src, seed = "karya", className = "", onZoom }: PreviewImageProps) {
  const { watermarkEnabled, watermarkOpacity } = useSettings();
  const [state, setState] = useState<{ src: string; wm: boolean }>({ src: "", wm: false });

  useEffect(() => {
    let alive = true;
    const fallback = `https://picsum.photos/seed/${encodeURIComponent(seed)}/900/600`;
    const source = src || fallback;
    const base = new Image();
    base.crossOrigin = "anonymous";
    const logo = new Image();
    let ready = 0;

    const compose = () => {
      if (!alive || ready < 2) return;
      try {
        const c = document.createElement("canvas");
        c.width = 900;
        c.height = 600;
        const ctx = c.getContext("2d");
        if (!ctx) throw new Error("no 2d");
        ctx.drawImage(base, 0, 0, 900, 600);
        if (watermarkEnabled) {
          const lw = 160;
          const lh = lw * (34 / 149); // rasio aset logo 149×34
          ctx.save();
          ctx.globalAlpha = Math.min(Math.max(watermarkOpacity, 0), 100) / 100;
          ctx.translate(450, 300);
          ctx.rotate(-Math.PI / 5);
          for (let x = -1200; x <= 1200; x += 230) {
            for (let y = -1200; y <= 1200; y += 105) {
              ctx.drawImage(logo, x - lw / 2, y - lh / 2, lw, lh);
            }
          }
          ctx.restore();
        }
        setState({ src: c.toDataURL("image/jpeg", 0.72), wm: true });
      } catch {
        setState({ src: source, wm: false }); // canvas gagal (CORS) → polos + overlay CSS
      }
    };

    base.onload = () => {
      ready++;
      compose();
    };
    logo.onload = () => {
      ready++;
      compose();
    };
    base.onerror = () => {
      if (alive) setState({ src: source, wm: false });
    };
    base.src = source;
    logo.src = LOGO;
    return () => {
      alive = false;
    };
  }, [seed, src, watermarkEnabled, watermarkOpacity]);

  return (
    <div
      className={`relative overflow-hidden bg-surface ${className}`}
      onContextMenu={(e) => e.preventDefault()}
      onClick={onZoom}
      style={onZoom ? { cursor: "zoom-in" } : undefined}
    >
      {state.src && (
        <img
          src={state.src}
          alt="Preview karya"
          draggable={false}
          className="h-full w-full object-cover"
        />
      )}
      {!state.wm && state.src && watermarkEnabled && (
        <img
          src={LOGO}
          alt=""
          aria-hidden="true"
          draggable={false}
          style={{ opacity: Math.min(Math.max(watermarkOpacity, 0), 100) / 100 }}
          className="pointer-events-none absolute inset-0 h-full w-full object-contain"
        />
      )}
    </div>
  );
}
