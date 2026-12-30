export default function PlaceholderSectionPage({ title, description, phaseLabel }) {
  return (
    <div className="bg-surface border border-border rounded-xl p-8 max-w-xl shadow-xs">
      <span className="inline-block px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary text-[11px] font-medium mb-3">
        {phaseLabel}
      </span>
      <h2 className="text-lg font-semibold text-on-surface">{title}</h2>
      <p className="text-sm text-on-surface-variant mt-1.5 leading-relaxed">{description}</p>
    </div>
  );
}
