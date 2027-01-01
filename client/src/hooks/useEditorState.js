import { useState, useCallback } from "react";

export const createDefaultDraft = (image = null) => ({
  resize: {
    enabled: false,
    width: image?.width ? String(image.width) : "",
    height: image?.height ? String(image.height) : "",
    lockAspect: true,
  },
  compression: {
    enabled: false,
    quality: 85,
  },
  filters: {
    preset: "none",
    brightness: 100,
    contrast: 100,
    saturation: 100,
    grayscale: false,
  },
  format: {
    target: "original",
  },
  backgroundRemoval: {
    enabled: false,
    mode: "transparent",
    bgColor: "#ffffff",
  },
});

export function useEditorState(image) {
  const [history, setHistory] = useState(() => [createDefaultDraft(image)]);
  const [index, setIndex] = useState(0);

  const draft = history[index];

  const updateSection = useCallback(
    (section, patch) => {
      setHistory((prev) => {
        const current = prev[index];
        const nextDraft = {
          ...current,
          [section]: {
            ...current[section],
            ...patch,
          },
        };
        const truncated = prev.slice(0, index + 1);
        return [...truncated, nextDraft];
      });
      setIndex((prev) => prev + 1);
    },
    [index]
  );

  const undo = useCallback(() => {
    setIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const redo = useCallback(() => {
    setIndex((prev) => Math.min(history.length - 1, prev + 1));
  }, [history.length]);

  const reset = useCallback(() => {
    const fresh = createDefaultDraft(image);
    setHistory([fresh]);
    setIndex(0);
  }, [image]);

  const syncImageDefaults = useCallback((loadedImage) => {
    const fresh = createDefaultDraft(loadedImage);
    setHistory([fresh]);
    setIndex(0);
  }, []);

  return {
    draft,
    updateSection,
    undo,
    redo,
    reset,
    syncImageDefaults,
    canUndo: index > 0,
    canRedo: index < history.length - 1,
    isDirty: index > 0,
  };
}
