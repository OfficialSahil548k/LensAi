import { ArrowLeft, Undo2, Redo2, RotateCcw, Download } from "lucide-react";

export default function EditorToolbar({
  image,
  onBack,
  onReset,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  isDirty,
  hasTransformed,
  showOriginal,
  onToggleOriginal,
  onDownload,
}) {
  return (
    <header className="h-14 bg-surface border-b border-border px-4 flex items-center justify-between gap-3 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-border bg-surface text-xs font-medium text-on-surface hover:bg-surface-subtle cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">My Images</span>
        </button>

        {image && (
          <div className="flex items-center gap-2 min-w-0">
            <h1 className="text-sm font-semibold text-on-surface truncate">
              {image.originalName}
            </h1>
            <span className="hidden md:inline-block px-2 py-0.5 rounded bg-surface-subtle border border-border text-[10px] font-mono uppercase text-on-surface-variant shrink-0">
              {image.format}
            </span>
            <span className="hidden lg:inline-block text-xs text-muted-gray font-mono shrink-0">
              {image.width} × {image.height} px
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div className="flex items-center border border-border rounded-lg overflow-hidden bg-surface">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo"
            aria-label="Undo"
            className="p-1.5 text-on-surface hover:bg-surface-subtle disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <div className="w-px h-4 bg-border" />
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo"
            aria-label="Redo"
            className="p-1.5 text-on-surface hover:bg-surface-subtle disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onReset}
          disabled={!isDirty}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-surface text-xs font-medium text-on-surface hover:bg-surface-subtle disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>

        {hasTransformed && (
          <button
            type="button"
            onClick={onToggleOriginal}
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
              showOriginal
                ? "border-primary bg-secondary text-primary"
                : "border-border bg-surface text-on-surface hover:bg-surface-subtle"
            }`}
          >
            {showOriginal ? "Viewing Original" : "View Original"}
          </button>
        )}

        <button
          type="button"
          onClick={onDownload}
          disabled={!hasTransformed}
          title={hasTransformed ? "Download transformed image" : "Apply a transformation to download"}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-medium hover:bg-primary-hover disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download</span>
        </button>
      </div>
    </header>
  );
}
