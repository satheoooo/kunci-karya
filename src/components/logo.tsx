interface LogoProps {
  /** Tinggi logo dalam px. Header default 28, footer 22. */
  height?: number;
  className?: string;
}

/** Logo KunciKarya dari aset resmi (public/logo-header.svg — wordmark + K outline). */
export function Logo({ height = 28, className }: LogoProps) {
  return (
    <img src="/logo-header.svg" alt="KunciKarya" style={{ height }} className={`w-auto self-start ${className ?? ""}`} />
  );
}
