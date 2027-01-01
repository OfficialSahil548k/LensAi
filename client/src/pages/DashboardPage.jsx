import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Image as ImageIcon, Zap, ArrowRight, Upload } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import CreditBadge from "../components/common/CreditBadge";
import UploadDropzone from "../components/images/UploadDropzone";

export default function DashboardPage() {
  const { user } = useAuth();
  const [recentImages, setRecentImages] = useState([]);
  const [totalImages, setTotalImages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);

  const fetchRecent = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("/images?page=1&limit=3");
      setRecentImages(res.data.images || []);
      setTotalImages(res.data.pagination?.total || 0);
    } catch {
      setRecentImages([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecent();
  }, [fetchRecent]);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="bg-surface border border-border rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div>
          <h2 className="text-xl font-semibold text-on-surface">
            Welcome back{user?.name ? `, ${user.name.split(" ")[0]}` : ""}!
          </h2>
          <p className="text-xs text-on-surface-variant mt-1">
            Upload an image to store it in your cloud library.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <CreditBadge />
          <button
            type="button"
            onClick={() => setShowUpload((prev) => !prev)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-xs font-medium hover:bg-primary-hover cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{showUpload ? "Hide Upload" : "Upload Image"}</span>
          </button>
        </div>
      </section>

      {showUpload && (
        <UploadDropzone
          onUploadSuccess={() => {
            fetchRecent();
          }}
        />
      )}

      {/* Real Stats Only */}
      <section className="grid sm:grid-cols-2 gap-4">
        <div className="bg-surface border border-border rounded-xl p-5 flex items-center justify-between shadow-xs">
          <div>
            <p className="text-xs text-muted-gray font-medium">Total Uploaded Images</p>
            <p className="text-2xl font-bold text-on-surface mt-1 font-mono">{totalImages}</p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-secondary text-primary flex items-center justify-center">
            <ImageIcon className="w-4 h-4" />
          </div>
        </div>
        <div className="bg-surface border border-border rounded-xl p-5 flex items-center justify-between shadow-xs">
          <div>
            <p className="text-xs text-muted-gray font-medium">Available Credits</p>
            <p className="text-2xl font-bold text-on-surface mt-1 font-mono">
              {user?.credits ?? 0}
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-secondary text-primary flex items-center justify-center">
            <Zap className="w-4 h-4" />
          </div>
        </div>
      </section>

      {/* Recent Images */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-on-surface">Recent Images</h3>
          <Link
            to="/images"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            <span>View all in My Images</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-3 gap-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-surface border border-border rounded-xl p-4 animate-pulse space-y-3"
              >
                <div className="h-36 bg-surface-subtle rounded-lg" />
                <div className="h-4 bg-surface-subtle rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : recentImages.length === 0 ? (
          <div className="bg-surface border border-border rounded-xl p-8 text-center">
            <p className="text-sm font-medium text-on-surface">No images yet</p>
            <p className="text-xs text-muted-gray mt-1">
              Click &ldquo;Upload Image&rdquo; above to add your first asset.
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-3 gap-4">
            {recentImages.map((img) => (
              <div
                key={img._id}
                className="bg-surface border border-border rounded-xl overflow-hidden shadow-xs"
              >
                <div className="h-36 bg-surface-subtle">
                  <img
                    src={img.secureUrl}
                    alt={img.originalName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-on-surface truncate">
                      {img.originalName}
                    </p>
                    <p className="text-[11px] text-muted-gray mt-0.5 font-mono">
                      {img.width} × {img.height} px
                    </p>
                  </div>
                  <Link
                    to={`/editor/${img._id}`}
                    className="px-2.5 py-1 rounded-md bg-secondary text-primary text-[11px] font-medium hover:opacity-90 shrink-0"
                  >
                    Edit
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
