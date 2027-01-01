import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowLeft, RefreshCw } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useEditorState } from "../hooks/useEditorState";
import EditorToolbar from "../components/editor/EditorToolbar";
import EditorCanvas from "../components/editor/EditorCanvas";
import EditorSidebar from "../components/editor/EditorSidebar";

export default function EditorPage() {
  const { imageId } = useParams();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();

  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);

  const [activePanel, setActivePanel] = useState("resize");
  const [zoom, setZoom] = useState(100);
  const [isFit, setIsFit] = useState(true);
  const [previewUrl, setPreviewUrl] = useState("");
  const [showOriginal, setShowOriginal] = useState(false);
  const [transforming, setTransforming] = useState(false);
  const [transformError, setTransformError] = useState("");

  const {
    draft,
    updateSection,
    undo,
    redo,
    reset,
    syncImageDefaults,
    canUndo,
    canRedo,
    isDirty,
  } = useEditorState(image);

  const fetchImage = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      setNotFound(false);
      const res = await api.get(`/images/${imageId}`);
      const loaded = res.data.image;
      setImage(loaded);
      syncImageDefaults(loaded);
    } catch (err) {
      const status = err.response?.status;
      if (status === 404 || status === 400) {
        setNotFound(true);
      } else {
        setError(err.response?.data?.message || "Failed to load image.");
      }
    } finally {
      setLoading(false);
    }
  }, [imageId, syncImageDefaults]);

  useEffect(() => {
    fetchImage();
  }, [fetchImage]);

  const handleZoomIn = () => {
    setIsFit(false);
    setZoom((prev) => Math.min(300, prev + 25));
  };

  const handleZoomOut = () => {
    setIsFit(false);
    setZoom((prev) => Math.max(25, prev - 25));
  };

  const handleFit = () => {
    setIsFit(true);
    setZoom(100);
  };

  const handleApplyTransform = async (operation, params) => {
    try {
      setTransforming(true);
      setTransformError("");
      const res = await api.post(`/images/${imageId}/transform`, { operation, params });
      setPreviewUrl(res.data.outputUrl);
      setShowOriginal(false);
    } catch (err) {
      setTransformError(err.response?.data?.message || "Transformation failed.");
    } finally {
      setTransforming(false);
    }
  };

  const handleRemoveBackground = async () => {
    if (transforming) return;
    const operationId =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? `bg_${crypto.randomUUID()}`
        : `bg_${Date.now()}`;
    try {
      setTransforming(true);
      setTransformError("");
      const res = await api.post(`/images/${imageId}/remove-background`, { operationId });

      if (res.data.status === "completed") {
        setPreviewUrl(res.data.outputUrl);
        setShowOriginal(false);
        await refreshUser();
        return;
      }

      if (res.data.status === "processing") {
        for (let i = 0; i < 20; i += 1) {
          await new Promise((r) => setTimeout(r, 2000));
          const poll = await api.get(`/history/${operationId}`);
          const rec = poll.data.history;
          if (rec?.status === "completed") {
            setPreviewUrl(rec.outputUrl);
            setShowOriginal(false);
            await refreshUser();
            return;
          }
          if (rec?.status === "failed") {
            setTransformError(rec.errorMessage || "Background removal failed.");
            await refreshUser();
            return;
          }
        }
        setTransformError("Background removal is taking longer than expected. Check Editing History shortly.");
      }
    } catch (err) {
      setTransformError(err.response?.data?.message || "Background removal failed.");
      await refreshUser();
    } finally {
      setTransforming(false);
    }
  };

  const handleDownload = async () => {
    const targetUrl = previewUrl || image?.secureUrl;
    if (!targetUrl) return;
    try {
      const resp = await fetch(targetUrl);
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `lensai-${image?.originalName || "image"}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setTransformError("Failed to download transformed image.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-canvas flex flex-col">
        <div className="h-14 bg-surface border-b border-border px-4 flex items-center">
          <div className="h-5 w-40 bg-surface-subtle rounded animate-pulse" />
        </div>
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="w-72 h-48 bg-surface border border-border rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (notFound || error) {
    return (
      <div className="min-h-screen bg-bg-canvas flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-surface border border-border rounded-xl p-6 text-center space-y-4 shadow-xs">
          <div className="w-10 h-10 rounded-lg bg-[#FFEDEC] text-error flex items-center justify-center mx-auto">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-on-surface">
              {notFound ? "Image not found" : "Unable to open image"}
            </h2>
            <p className="text-xs text-muted-gray mt-1">
              {notFound
                ? "This image does not exist or you do not have permission to view it."
                : error}
            </p>
          </div>
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => navigate("/images")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-surface text-xs font-medium text-on-surface cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to My Images
            </button>
            {!notFound && (
              <button
                type="button"
                onClick={fetchImage}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-medium cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen lg:h-screen bg-bg-canvas flex flex-col overflow-hidden">
      <EditorToolbar
        image={image}
        onBack={() => navigate("/images")}
        onReset={() => {
          reset();
          setPreviewUrl("");
          setShowOriginal(false);
          setTransformError("");
        }}
        onUndo={undo}
        onRedo={redo}
        canUndo={canUndo}
        canRedo={canRedo}
        isDirty={isDirty || Boolean(previewUrl)}
        hasTransformed={Boolean(previewUrl)}
        showOriginal={showOriginal}
        onToggleOriginal={() => setShowOriginal((prev) => !prev)}
        onDownload={handleDownload}
      />

      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        <EditorCanvas
          image={image}
          previewUrl={previewUrl}
          showOriginal={showOriginal}
          zoom={zoom}
          isFit={isFit}
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          onFit={handleFit}
        />

        <EditorSidebar
          activePanel={activePanel}
          onSelectPanel={setActivePanel}
          draft={draft}
          image={image}
          onUpdate={updateSection}
          onApply={handleApplyTransform}
          onRemoveBackground={handleRemoveBackground}
          credits={user?.credits ?? 0}
          transforming={transforming}
          transformError={transformError}
        />
      </div>
    </div>
  );
}
