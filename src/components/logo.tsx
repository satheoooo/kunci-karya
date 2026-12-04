interface LogoProps {
  /** Tinggi logo dalam px. Header default 28, footer 22. */
  height?: number;
  className?: string;
}

/**
 * Logo KunciKarya dari aset resmi (public/logo-header.png — wordmark + K
 * outline, PNG transparan). ponytail: sumber 149×34 px — minta asset
 * resolusi lebih tinggi / SVG ke desainer supaya tajam di layar retina.
 */
export function Logo({ height = 28, className }: LogoProps) {
  return (
    <img src="/logo-header.png" alt="KunciKarya" style={{ height }} className={`w-auto ${className ?? ""}`} />
  );
}
