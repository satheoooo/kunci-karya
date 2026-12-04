/** Mock preview ter-watermark. Ganti dengan signed URL preview dari API. */
export function PreviewImage({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1200 800" className={className} role="img" aria-label="Preview karya ber-watermark">
      <rect width="1200" height="800" fill="#F7F7F5" />
      <rect x="60" y="60" width="480" height="310" rx="24" fill="#E5E7EB" />
      <rect x="580" y="60" width="560" height="310" rx="24" fill="#C8F135" />
      <rect x="60" y="410" width="760" height="330" rx="24" fill="#111111" />
      <rect x="860" y="410" width="280" height="330" rx="24" fill="#E5E7EB" />
      <g fill="#FFFFFF" fillOpacity="0.28" fontFamily="Inter, system-ui, sans-serif" fontWeight="700" fontSize="56">
        <text x="120" y="250">KUNCIKARYA</text>
        <text x="420" y="480">PREVIEW</text>
        <text x="150" y="660">PREVIEW</text>
        <text x="640" y="300">PREVIEW</text>
      </g>
    </svg>
  );
}
