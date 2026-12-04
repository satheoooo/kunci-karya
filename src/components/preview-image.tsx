/** Preview foto karya. ponytail: picsum (gambar random internet) — ganti signed URL preview dari API saat backend jalan. */
export function PreviewImage({ seed = "karya", className = "" }: { seed?: string; className?: string }) {
  return (
    <img
      src={`https://picsum.photos/seed/${encodeURIComponent(seed)}/1200/800`}
      alt="Preview karya"
      className={`bg-surface object-cover ${className}`}
    />
  );
}
