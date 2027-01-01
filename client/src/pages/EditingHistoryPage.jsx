import { useState, useEffect, useCallback } from "react";
import { History, ExternalLink, RefreshCw, CheckCircle2, XCircle, Clock } from "lucide-react";
import api from "../services/api";

export default function EditingHistoryPage() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchHistory = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get(`/history?page=${page}&limit=12`);
      setItems(res.data.history || []);
      setPagination(res.data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load editing history.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory(1);
  }, [fetchHistory]);

  const statusBadge = (status) => {
    if (status === "completed") {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-medium">
          <CheckCircle2 className="w-3 h-3" />
          Completed
        </span>
      );
    }
    if (status === "failed") {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFEDEC] text-error text-[11px] font-medium">
          <XCircle className="w-3 h-3" />
          Failed
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-subtle text-muted-gray text-[11px] font-medium">
        <Clock className="w-3 h-3" />
        Processing
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-on-surface">Editing History</h2>
        <p className="text-xs text-on-surface-variant mt-1">
          View your image transformations, statuses, and output results.
        </p>
      </div>

      {error && (
        <div className="bg-[#FFEDEC] border border-error/20 rounded-xl p-4 flex items-center justify-between">
          <p className="text-xs font-medium text-error">{error}</p>
          <button
            type="button"
            onClick={() => fetchHistory(pagination.page)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-border text-xs font-medium text-on-surface cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="bg-surface border border-border rounded-xl p-4 animate-pulse flex items-center gap-4"
            >
              <div className="w-14 h-14 bg-surface-subtle rounded-lg shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-surface-subtle rounded w-1/3" />
                <div className="h-3 bg-surface-subtle rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-surface border border-border rounded-xl p-12 text-center">
          <div className="w-10 h-10 rounded-lg bg-secondary text-primary flex items-center justify-center mx-auto mb-3">
            <History className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-semibold text-on-surface">No editing history yet</h3>
          <p className="text-xs text-muted-gray mt-1">
            Open an image in the editor and apply a transformation to see it here.
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.operationId}
                className="bg-surface border border-border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={item.outputUrl || item.originalUrl}
                    alt={item.imageId?.originalName || "Edited image"}
                    className="w-14 h-14 rounded-lg object-cover bg-surface-subtle border border-border shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-medium text-on-surface truncate">
                        {item.imageId?.originalName || "Image"}
                      </p>
                      <span className="px-2 py-0.5 rounded bg-surface-subtle border border-border text-[10px] font-mono uppercase text-on-surface-variant">
                        {item.operation}
                      </span>
                      {statusBadge(item.status)}
                    </div>
                    <p className="text-xs text-muted-gray mt-1 font-mono truncate">
                      {JSON.stringify(item.transformation)}
                    </p>
                    <p className="text-[11px] text-muted-gray mt-0.5">
                      {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                {item.status === "completed" && item.outputUrl && (
                  <a
                    href={item.outputUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary text-primary text-xs font-medium hover:opacity-90 shrink-0 self-start sm:self-center"
                  >
                    <span>View Result</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-muted-gray">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} operations)
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => fetchHistory(pagination.page - 1)}
                  className="px-3 py-1.5 rounded-lg border border-border bg-surface text-xs font-medium disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => fetchHistory(pagination.page + 1)}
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
