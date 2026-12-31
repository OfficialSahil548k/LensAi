import { useState, useRef } from "react";
import { UploadCloud, X, CheckCircle2, AlertCircle } from "lucide-react";
import api from "../../services/api";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_SIZE_BYTES = 10 * 1024 * 1024;

export default function UploadDropzone({ onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const inputRef = useRef(null);

  const resetSelection = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl("");
    setProgress(0);
    setError("");
    setSuccessMsg("");
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleFileSelect = (selected) => {
    if (!selected) return;
    setError("");
    setSuccessMsg("");

    if (!ALLOWED_TYPES.has(selected.type)) {
      setError("Unsupported format. Please select a JPEG, PNG, or WebP image.");
      return;
    }

    if (selected.size > MAX_SIZE_BYTES) {
      setError("File exceeds the 10 MB maximum size limit.");
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  };

  const handleUpload = async () => {
    if (!file || uploading) return;
    setUploading(true);
    setProgress(0);
    setError("");
    setSuccessMsg("");

    const formData = new FormData();
    formData.append("image", file);

    try {
      const res = await api.post("/images/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (evt) => {
          if (evt.total) {
            setProgress(Math.round((evt.loaded * 100) / evt.total));
          }
        },
      });
      setSuccessMsg("Image uploaded successfully.");
      if (onUploadSuccess) onUploadSuccess(res.data.image);
      setTimeout(() => {
        resetSelection();
      }, 1000);
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-surface border border-border rounded-xl p-5 shadow-xs">
      {!file ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            handleFileSelect(e.dataTransfer.files?.[0]);
          }}
          onClick={() => inputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
            dragActive
              ? "border-primary bg-secondary/40"
              : "border-border-strong hover:border-primary/60 hover:bg-surface-subtle"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => handleFileSelect(e.target.files?.[0])}
          />
          <div className="w-10 h-10 rounded-lg bg-secondary text-primary flex items-center justify-center mx-auto mb-3">
            <UploadCloud className="w-5 h-5" />
          </div>
          <p className="text-sm font-medium text-on-surface">
            Drag and drop an image here, or click to browse
          </p>
          <p className="text-xs text-muted-gray mt-1">
            JPEG, PNG, or WebP • Max 10 MB • Max 6000 × 6000 px
          </p>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <img
            src={previewUrl}
            alt="Upload preview"
            className="w-24 h-24 rounded-lg object-cover border border-border shrink-0"
          />
          <div className="flex-1 min-w-0 w-full">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-on-surface truncate">{file.name}</p>
              {!uploading && (
                <button
                  type="button"
                  onClick={resetSelection}
                  aria-label="Cancel selection"
                  className="p-1 rounded-md text-muted-gray hover:bg-surface-subtle cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <p className="text-xs text-muted-gray mt-0.5 font-mono">
              {(file.size / (1024 * 1024)).toFixed(2)} MB
            </p>

            {uploading && (
              <div className="mt-2.5">
                <div className="h-1.5 w-full bg-surface-subtle rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all duration-150"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="text-[11px] text-muted-gray mt-1">Uploading... {progress}%</p>
              </div>
            )}

            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={handleUpload}
                disabled={uploading}
                className="px-4 py-1.5 rounded-lg bg-primary text-white text-xs font-medium hover:bg-primary-hover disabled:opacity-50 cursor-pointer"
              >
                {uploading ? "Uploading..." : "Upload Image"}
              </button>
              {!uploading && (
                <button
                  type="button"
                  onClick={resetSelection}
                  className="px-3 py-1.5 rounded-lg border border-border text-xs font-medium text-on-surface hover:bg-surface-subtle cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-3 flex items-center gap-2 p-2.5 rounded-lg bg-[#FFEDEC] text-error text-xs font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="mt-3 flex items-center gap-2 p-2.5 rounded-lg bg-[#BEFFDB] text-[#002113] text-xs font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-success" />
          <span>{successMsg}</span>
        </div>
      )}
    </div>
  );
}
