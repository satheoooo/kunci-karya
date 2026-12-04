interface LogoProps {
  /** Ukuran wordmark; default 24 (header). Footer pakai 22. */
  size?: number;
  className?: string;
}

/**
 * Logo KunciKarya: glyph "K" dari vector Figma (viewBox 18.7×17.45, dua path
 * NONZERO = outline K) + wordmark Inter 700.
 * Proporsi Figma: glyph 19×17 di x68,y38; wordmark 24px di x90 (gap ~3px).
 */
export function Logo({ size = 24, className }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-[3px] ${className ?? ""}`}>
      <svg
        viewBox="0 0 18.7017 17.4545"
        height={Math.round(size * 0.72)}
        width={Math.round(size * 0.78)}
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M0 17.4545L0 0L3.69034 0L3.69034 7.69602L3.69034 12.4943L7.69034 7.69602L10.2017 0L14.625 0L8.14773 7.81534L14.7017 17.4545L10.2869 17.4545L5.50568 10.2784L3.69034 12.4943L3.69034 17.4545L0 17.4545Z" />
        <path d="M4 17.4545L4 0L7.69034 0L7.69034 7.69602L7.92045 7.69602L14.2017 0L18.625 0L12.1477 7.81534L18.7017 17.4545L14.2869 17.4545L9.50568 10.2784L7.69034 12.4943L7.69034 17.4545L4 17.4545Z" />
      </svg>
      <span style={{ fontSize: size }} className="font-bold leading-none tracking-[-0.02em]">
        KunciKarya
      </span>
    </span>
  );
}
