export function PlaceholderImage({ className }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-center bg-slate-200 text-slate-500 ${className || ""}`}
      style={{ aspectRatio: "4/3" }}
    >
      <span className="text-sm">No image</span>
    </div>
  );
}
