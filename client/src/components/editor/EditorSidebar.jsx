import { Maximize, Minimize2, Sliders, FileType, Sparkles } from "lucide-react";
import EditorPanel from "./EditorPanel";

const PANELS = [
  { id: "resize", label: "Resize", icon: Maximize },
  { id: "compression", label: "Compress", icon: Minimize2 },
  { id: "filters", label: "Filters", icon: Sliders },
  { id: "format", label: "Format", icon: FileType },
  { id: "backgroundRemoval", label: "BG Remove", icon: Sparkles },
];

export default function EditorSidebar({
  activePanel,
  onSelectPanel,
  draft,
  image,
  onUpdate,
  onApply,
  onRemoveBackground,
  credits,
  transforming,
  transformError,
}) {
  return (
    <aside className="w-full lg:w-80 bg-surface border-t lg:border-t-0 lg:border-l border-border flex flex-col shrink-0">
      <div className="grid grid-cols-5 lg:grid-cols-5 border-b border-border bg-surface-subtle">
        {PANELS.map((panel) => {
          const Icon = panel.icon;
          const active = activePanel === panel.id;
          return (
            <button
              key={panel.id}
              type="button"
              onClick={() => onSelectPanel(panel.id)}
              className={`flex flex-col items-center justify-center gap-1 py-2.5 px-1 text-[11px] font-medium border-b-2 transition-colors cursor-pointer ${
                active
                  ? "border-primary text-primary bg-surface"
                  : "border-transparent text-muted-gray hover:text-on-surface"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="truncate max-w-full">{panel.label}</span>
            </button>
          );
        })}
      </div>

      <div className="p-4 flex-1 overflow-y-auto space-y-4">
        {transformError && (
          <div className="p-2.5 rounded-lg bg-[#FFEDEC] border border-error/20 text-xs text-error">
            {transformError}
          </div>
        )}
        <EditorPanel
          activePanel={activePanel}
          draft={draft}
          image={image}
          onUpdate={onUpdate}
          onApply={onApply}
          onRemoveBackground={onRemoveBackground}
          credits={credits}
          transforming={transforming}
        />
      </div>

      <div className="px-4 py-3 border-t border-border bg-surface-subtle">
        <p className="text-[11px] text-muted-gray">
          Non-destructive editing. Original image is preserved in your library.
        </p>
      </div>
    </aside>
  );
}
