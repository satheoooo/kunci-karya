import { useEffect, useState } from "react";
import { useSettings } from "../lib/settings";

interface PreviewImageProps {
  src?: string;
  className?: string;
  watermark?: boolean;
  rendered?: boolean;
}

const LOGO = "/logo-header.svg";

export function PreviewImage({ rendered, ...props }: PreviewImageProps) {
  const [failed, setFailed] = useState("");
  if (!rendered) return <LocalPreview {...props} />;
  return (
    <div className={`grid place-items-center overflow-hidden bg-surface ${props.className}`}>
      {failed === props.src ? <p role="status" className="p-3 text-center text-xs text-muted">Preview gagal dimuat. Muat ulang portal.</p>
        : <img src={props.src} alt="Preview karya" referrerPolicy="no-referrer" draggable={false}
            onError={() => setFailed(props.src ?? "")} className="h-full min-h-0 w-full object-contain" />}
    </div>
  );
}

function LocalPreview({ src, className = "", watermark }: PreviewImageProps) {
  const settings = useSettings();
  const watermarkEnabled = watermark ?? settings.watermarkEnabled;
  const { watermarkOpacity } = settings;
  const [state, setState] = useState<{ src: string; wm: boolean; w?: number; h?: number }>({ src: "", wm: false });

  useEffect(() => {
    let alive = true;
    if (!src) return;
    const source = src;
    const base = new Image();
    base.crossOrigin = "anonymous";
    const logo = new Image();
    let ready = 0;

    const compose = () => {
      if (!alive || ready < 2) return;
      try {
        // Kanvas mengikuti ukuran asli gambar — tidak dipaksa ke rasio kotak.
        const w = base.naturalWidth || 900;
        const h = base.naturalHeight || 600;
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const ctx = c.getContext("2d");
        if (!ctx) throw new Error("no 2d");
        ctx.drawImage(base, 0, 0, w, h);
        if (watermarkEnabled) {
          // Skala watermark relatif ukuran gambar, bukan angka mati.
          const lw = Math.max(w, h * 0.5) * 0.18;
          const lh = lw * (34 / 149); // rasio aset logo 149×34
          const stepX = lw * 1.45;
          const stepY = lh * 3;
          ctx.save();
          ctx.globalAlpha = Math.min(Math.max(watermarkOpacity, 0), 100) / 100;
          ctx.translate(w / 2, h / 2);
          ctx.rotate(-Math.PI / 5);
          const reach = Math.hypot(w, h);
          for (let x = -reach; x <= reach; x += stepX) {
            for (let y = -reach; y <= reach; y += stepY) {
              ctx.drawImage(logo, x - lw / 2, y - lh / 2, lw, lh);
            }
          }
          ctx.restore();
        }
        setState({ src: c.toDataURL("image/jpeg", 0.94), wm: true, w, h });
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
    logo.onerror = () => { if (alive) setState({ src: source, wm: false }); };
    logo.src = LOGO;
    return () => {
      alive = false;
    };
  }, [src, watermarkEnabled, watermarkOpacity]);

  return (
    <div
      className={`relative overflow-hidden bg-surface ${className}`}
      onContextMenu={(e) => e.preventDefault()}
    >
      {(!src || !state.src) && <span className="grid h-full w-full place-items-center px-3 text-center text-xs text-muted">{src ? "Memuat preview…" : "Preview tidak tersedia"}</span>}
      {src && state.src && (
        // object-contain: gambar utuh sesuai rasio asli, sisa ruang kotak dibiarkan kosong.
        <img
          src={state.src}
          alt="Preview karya"
          draggable={false}
          className="h-full w-full object-contain"
        />
      )}
      {src && !state.wm && state.src && watermarkEnabled && (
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
