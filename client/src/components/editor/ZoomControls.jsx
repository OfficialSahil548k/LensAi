import { ZoomIn, ZoomOut, Maximize2 } from "lucide-react";

export default function ZoomControls({ zoom, isFit, onZoomIn, onZoomOut, onFit }) {
  return (
    <div className="inline-flex items-center gap-1 bg-surface/95 backdrop-blur border border-border rounded-lg px-2 py-1 shadow-sm">
      <button
        type="button"
        onClick={onZoomOut}
        disabled={!isFit && zoom <= 25}
        title="Zoom out"
        aria-label="Zoom out"
        className="p-1 rounded hover:bg-surface-subtle text-on-surface disabled:opacity-35 cursor-pointer"
      >
        <ZoomOut className="w-3.5 h-3.5" />
      </button>

      <span className="px-2 text-xs font-mono text-on-surface min-w-[3.25rem] text-center">
        {isFit ? "Fit" : `${zoom}%`}
      </span>

      <button
        type="button"
        onClick={onZoomIn}
        disabled={!isFit && zoom >= 300}
        title="Zoom in"
        aria-label="Zoom in"
        className="p-1 rounded hover:bg-surface-subtle text-on-surface disabled:opacity-35 cursor-pointer"
      >
        <ZoomIn className="w-3.5 h-3.5" />
      </button>

      <div className="w-px h-4 bg-border mx-0.5" />

      <button
        type="button"
        onClick={onFit}
        title="Fit to screen"
        className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium cursor-pointer ${
          isFit
            ? "bg-secondary text-primary"
            : "text-on-surface-variant hover:bg-surface-subtle"
        }`}
      >
        <Maximize2 className="w-3 h-3" />
        <span>Fit</span>
      </button>
    </div>
  );
}
