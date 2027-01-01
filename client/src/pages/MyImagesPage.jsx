import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Trash2, Image as ImageIcon, RefreshCw, Sliders } from "lucide-react";
import api from "../services/api";
import UploadDropzone from "../components/images/UploadDropzone";

export default function MyImagesPage() {
  const [images, setImages] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchImages = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get(`/images?page=${page}&limit=12`);
      setImages(res.data.images || []);
      setPagination(res.data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load images.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchImages(1);
  }, [fetchImages]);

  const handleDelete = async (id) => {
    try {
      setDeletingId(id);
      await api.delete(`/images/${id}`);
      setConfirmDeleteId(null);
      await fetchImages(pagination.page);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete image.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-on-surface">My Images</h2>
        <p className="text-xs text-on-surface-variant mt-1">
          Upload and manage your JPEG, PNG, and WebP assets.
        </p>
      </div>

      <UploadDropzone onUploadSuccess={() => fetchImages(1)} />

      {error && (
        <div className="bg-[#FFEDEC] border border-error/20 rounded-xl p-4 flex items-center justify-between">
          <p className="text-xs font-medium text-error">{error}</p>
          <button
            type="button"
            onClick={() => fetchImages(pagination.page)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-border text-xs font-medium text-on-surface cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="bg-surface border border-border rounded-xl p-4 animate-pulse space-y-3"
            >
              <div className="h-44 bg-surface-subtle rounded-lg" />
              <div className="h-4 bg-surface-subtle rounded w-2/3" />
              <div className="h-3 bg-surface-subtle rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : images.length === 0 ? (
        <div className="bg-surface border border-border rounded-xl p-12 text-center">
          <div className="w-10 h-10 rounded-lg bg-secondary text-primary flex items-center justify-center mx-auto mb-3">
            <ImageIcon className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-semibold text-on-surface">No images uploaded yet</h3>
          <p className="text-xs text-muted-gray mt-1">
            Use the upload dropzone above to add your first image.
          </p>
        </div>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {images.map((img) => (
              <div
                key={img._id}
                className="bg-surface border border-border rounded-xl overflow-hidden shadow-xs flex flex-col"
              >
                <div className="h-44 bg-surface-subtle overflow-hidden">
                  <img
                    src={img.secureUrl}
                    alt={img.originalName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-on-surface truncate">
                        {img.originalName}
                      </p>
                      <span className="px-2 py-0.5 rounded bg-surface-subtle border border-border text-[10px] font-mono uppercase text-on-surface-variant shrink-0">
                        {img.format}
                      </span>
                    </div>
                    <p className="text-xs text-muted-gray mt-1 font-mono">
                      {img.width} × {img.height} px •{" "}
                      {new Date(img.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-border">
                    <Link
                      to={`/editor/${img._id}`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-secondary text-primary text-xs font-medium hover:opacity-90"
                    >
                      <Sliders className="w-3.5 h-3.5" />
                      <span>Open in Editor</span>
                    </Link>
                    {confirmDeleteId === img._id ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1 rounded-md border border-border text-xs text-on-surface cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === img._id}
                          onClick={() => handleDelete(img._id)}
                          className="px-2.5 py-1 rounded-md bg-error text-white text-xs font-medium cursor-pointer disabled:opacity-50"
                        >
                          {deletingId === img._id ? "Deleting..." : "Confirm"}
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(img._id)}
                        aria-label={`Delete ${img.originalName}`}
                        className="p-1.5 rounded-lg bg-[#FFEDEC] text-error hover:opacity-90 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-muted-gray">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} images)
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => fetchImages(pagination.page - 1)}
                  className="px-3 py-1.5 rounded-lg border border-border bg-surface text-xs font-medium disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => fetchImages(pagination.page + 1)}
                  className="px-3 py-1.5 rounded-lg border border-border bg-surface text-xs font-medium disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
