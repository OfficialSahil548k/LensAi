export default function BrandLogo({ size = "md" }) {
  const iconSize = size === "sm" ? "w-7 h-7 text-xs" : "w-8 h-8 text-sm";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} rounded-lg bg-primary text-white font-bold flex items-center justify-center shadow-xs`}
      >
        L
      </div>
      <span className="text-[17px] font-bold tracking-tight text-on-surface">LensAI</span>
    </div>
  );
}
