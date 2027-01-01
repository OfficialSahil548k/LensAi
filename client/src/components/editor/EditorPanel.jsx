export default function EditorPanel({
  activePanel,
  draft,
  image,
  onUpdate,
  onApply,
  onRemoveBackground,
  credits = 0,
  transforming,
}) {
  const ApplyButton = ({ label, onClick }) => (
    <button
      type="button"
      disabled={transforming}
      onClick={onClick}
      className="w-full mt-2 py-2 px-3 rounded-lg bg-primary text-white text-xs font-medium hover:bg-primary-hover disabled:opacity-50 cursor-pointer"
    >
      {transforming ? "Processing..." : label}
    </button>
  );
  if (activePanel === "resize") {
    const { enabled, width, height, lockAspect } = draft.resize;
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-on-surface">Resize</h3>
          <label className="inline-flex items-center gap-2 text-xs text-on-surface-variant cursor-pointer">
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => onUpdate("resize", { enabled: e.target.checked })}
              className="rounded border-border"
            />
            <span>Enable</span>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-muted-gray mb-1">Width (px)</label>
            <input
              type="number"
              min={1}
              max={6000}
              value={width}
              onChange={(e) => onUpdate("resize", { width: e.target.value, enabled: true })}
              placeholder={image?.width ? String(image.width) : "Width"}
              className="w-full px-2.5 py-1.5 rounded-lg border border-border bg-surface text-xs font-mono text-on-surface"
            />
          </div>
          <div>
            <label className="block text-xs text-muted-gray mb-1">Height (px)</label>
            <input
              type="number"
              min={1}
              max={6000}
              value={height}
              onChange={(e) => onUpdate("resize", { height: e.target.value, enabled: true })}
              placeholder={image?.height ? String(image.height) : "Height"}
              className="w-full px-2.5 py-1.5 rounded-lg border border-border bg-surface text-xs font-mono text-on-surface"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-on-surface-variant cursor-pointer">
          <input
            type="checkbox"
            checked={lockAspect}
            onChange={(e) => onUpdate("resize", { lockAspect: e.target.checked })}
            className="rounded border-border"
          />
          <span>Lock aspect ratio</span>
        </label>

        <ApplyButton
          label="Apply Resize"
          onClick={() =>
            onApply("resize", {
              width: width ? Number(width) : undefined,
              height: height ? Number(height) : undefined,
              crop: lockAspect ? "limit" : "fill",
            })
          }
        />
      </div>
    );
  }

  if (activePanel === "compression") {
    const { enabled, quality } = draft.compression;
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-on-surface">Compression</h3>
          <label className="inline-flex items-center gap-2 text-xs text-on-surface-variant cursor-pointer">
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => onUpdate("compression", { enabled: e.target.checked })}
              className="rounded border-border"
            />
            <span>Enable</span>
          </label>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-muted-gray">Quality</span>
            <span className="font-mono text-on-surface">{quality}%</span>
          </div>
          <input
            type="range"
            min={10}
            max={100}
            value={quality}
            onChange={(e) =>
              onUpdate("compression", { quality: Number(e.target.value), enabled: true })
            }
            className="w-full accent-primary cursor-pointer"
          />
        </div>

        <ApplyButton
          label="Apply Compression"
          onClick={() => onApply("compress", { quality })}
        />
      </div>
    );
  }

  if (activePanel === "filters") {
    const { preset, brightness, contrast, saturation, grayscale } = draft.filters;
    return (
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-on-surface">Filters</h3>

        <div>
          <label className="block text-xs text-muted-gray mb-1.5">Preset</label>
          <select
            value={preset}
            onChange={(e) => onUpdate("filters", { preset: e.target.value })}
            className="w-full px-2.5 py-1.5 rounded-lg border border-border bg-surface text-xs text-on-surface"
          >
            <option value="none">None (Original)</option>
            <option value="vivid">Vivid</option>
            <option value="warm">Warm</option>
            <option value="cool">Cool</option>
            <option value="noir">Noir</option>
          </select>
        </div>

        {[
          { key: "brightness", label: "Brightness", val: brightness },
          { key: "contrast", label: "Contrast", val: contrast },
          { key: "saturation", label: "Saturation", val: saturation },
        ].map((item) => (
          <div key={item.key}>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-muted-gray">{item.label}</span>
              <span className="font-mono text-on-surface">{item.val}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={200}
              value={item.val}
              onChange={(e) => onUpdate("filters", { [item.key]: Number(e.target.value) })}
              className="w-full accent-primary cursor-pointer"
            />
          </div>
        ))}

        <label className="inline-flex items-center gap-2 text-xs text-on-surface-variant cursor-pointer">
          <input
            type="checkbox"
            checked={grayscale}
            onChange={(e) => onUpdate("filters", { grayscale: e.target.checked })}
            className="rounded border-border"
          />
          <span>Grayscale</span>
        </label>

        <ApplyButton
          label="Apply Filter"
          onClick={() => {
            if (grayscale) return onApply("filter", { type: "grayscale" });
            if (brightness !== 100) {
              return onApply("filter", { type: "brightness", intensity: brightness - 100 });
            }
            if (contrast !== 100) {
              return onApply("filter", { type: "contrast", intensity: contrast - 100 });
            }
            return onApply("filter", { type: "sepia", intensity: 80 });
          }}
        />
      </div>
    );
  }

  if (activePanel === "format") {
    const { target } = draft.format;
    return (
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-on-surface">Format Conversion</h3>
        <div className="grid grid-cols-2 gap-2">
          {["original", "jpeg", "png", "webp"].map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => onUpdate("format", { target: fmt })}
              className={`px-3 py-2 rounded-lg border text-xs font-medium uppercase cursor-pointer ${
                target === fmt
                  ? "border-primary bg-secondary text-primary"
                  : "border-border bg-surface text-on-surface hover:bg-surface-subtle"
              }`}
            >
              {fmt}
            </button>
          ))}
        </div>

        <ApplyButton
          label="Convert Format"
          onClick={() =>
            onApply("convert", {
              format: target === "original" ? image?.format || "jpeg" : target,
            })
          }
        />
      </div>
    );
  }

  if (activePanel === "backgroundRemoval") {
    const insufficient = credits < 5;
    return (
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-on-surface">AI Background Removal</h3>

        <div className="bg-surface-subtle border border-border rounded-lg p-3 space-y-1.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-muted-gray">Operation Cost</span>
            <span className="font-mono font-semibold text-on-surface">5 credits</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-gray">Available Balance</span>
            <span className="font-mono font-semibold text-primary">{credits} credits</span>
          </div>
        </div>

        {insufficient && (
          <p className="text-xs text-error bg-[#FFEDEC] border border-error/20 rounded-lg p-2.5">
            Insufficient credits. You need at least 5 credits to run AI background removal.
          </p>
        )}

        <button
          type="button"
          disabled={transforming || insufficient}
          onClick={onRemoveBackground}
          className="w-full py-2 px-3 rounded-lg bg-primary text-white text-xs font-medium hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {transforming ? "Removing Background..." : "Remove Background (5 Credits)"}
        </button>

        <p className="text-[11px] text-muted-gray">
          Outputs a transparent PNG. Failed operations do not deduct credits.
        </p>
      </div>
    );
  }

  return null;
}
