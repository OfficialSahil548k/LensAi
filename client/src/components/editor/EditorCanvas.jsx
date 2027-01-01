import ZoomControls from "./ZoomControls";

export default function EditorCanvas({
  image,
  previewUrl,
  showOriginal,
  zoom,
  isFit,
  onZoomIn,
  onZoomOut,
  onFit,
}) {
  const activeSrc = showOriginal || !previewUrl ? image?.secureUrl : previewUrl;
  return (
    <div className="relative flex-1 bg-surface-subtle overflow-auto flex items-center justify-center p-4 sm:p-8 min-h-[320px]">
      {image && (
        <div className="flex items-center justify-center max-w-full max-h-full">
          <img
            src={activeSrc}
            alt={image.originalName}
            style={
              isFit
                ? undefined
                : {
                    transform: `scale(${zoom / 100})`,
                    transformOrigin: "center center",
                  }
            }
            className={`rounded-lg shadow-sm border border-border transition-transform duration-150 ${
              isFit ? "max-w-full max-h-[calc(100vh-12rem)] object-contain" : ""
            }`}
          />
        </div>
      )}

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
        <ZoomControls
          zoom={zoom}
          isFit={isFit}
          onZoomIn={onZoomIn}
          onZoomOut={onZoomOut}
          onFit={onFit}
        />
      </div>
    </div>
  );
}
