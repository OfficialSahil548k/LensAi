import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, LogOut, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [confirmLogout, setConfirmLogout] = useState(false);

  const handleLogout = async () => {
    navigate("/", { replace: true });
    await logout();
  };

  const createdDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "—";

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h2 className="text-xl font-semibold text-on-surface">Account Settings</h2>
        <p className="text-xs text-on-surface-variant mt-1">
          Manage your profile details, credit balance, and session.
        </p>
      </div>

      {/* Profile Card */}
      <section className="bg-surface border border-border rounded-xl p-6 shadow-xs">
        <div className="flex items-center gap-4 pb-5 border-b border-border">
          {user?.profilePicture ? (
            <img
              src={user.profilePicture}
              alt={user.name}
              className="w-14 h-14 rounded-full object-cover border border-border"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-secondary text-on-secondary text-lg font-semibold flex items-center justify-center">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
          )}
          <div className="min-w-0">
            <h3 className="text-base font-semibold text-on-surface truncate">{user?.name}</h3>
            <p className="text-xs text-on-surface-variant truncate">{user?.email}</p>
            <div className="inline-flex items-center gap-1.5 mt-1.5 text-[11px] text-muted-gray">
              <ShieldCheck className="w-3.5 h-3.5 text-success" />
              <span>Signed in with Google</span>
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 pt-5">
          <div>
            <p className="text-[11px] font-medium text-muted-gray uppercase tracking-wide">
              Account ID
            </p>
            <p className="text-xs font-mono text-on-surface mt-1 truncate">{user?.id || "—"}</p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-muted-gray uppercase tracking-wide">
              Available Credits
            </p>
            <p className="text-xs font-mono font-semibold text-on-surface mt-1">
              {user?.credits ?? 0} credits
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-muted-gray uppercase tracking-wide">
              Member Since
            </p>
            <p className="text-xs text-on-surface mt-1">{createdDate}</p>
          </div>
        </div>
      </section>

      {/* Transaction History Link */}
      <section className="bg-surface border border-border rounded-xl p-5 flex items-center justify-between gap-4 shadow-xs">
        <div>
          <h3 className="text-sm font-semibold text-on-surface">Transaction History</h3>
          <p className="text-xs text-on-surface-variant mt-0.5">
            View past Razorpay credit purchases and credit usage.
          </p>
        </div>
        <Link
          to="/transactions"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-border text-xs font-medium text-on-surface hover:bg-surface-subtle shrink-0"
        >
          <span>View Transactions</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </section>

      {/* Sign Out */}
      <section className="bg-surface border border-border rounded-xl p-5 flex items-center justify-between gap-4 shadow-xs">
        <div>
          <h3 className="text-sm font-semibold text-on-surface">Sign out</h3>
          <p className="text-xs text-on-surface-variant mt-0.5">
            End your current LensAI session on this browser.
          </p>
        </div>
        {!confirmLogout ? (
          <button
            type="button"
            onClick={() => setConfirmLogout(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FFEDEC] text-error text-xs font-medium hover:opacity-90 cursor-pointer shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Log out</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmLogout(false)}
              className="px-3 py-1.5 rounded-lg border border-border text-xs font-medium text-on-surface hover:bg-surface-subtle cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-lg bg-error text-white text-xs font-medium hover:opacity-90 cursor-pointer"
            >
              Confirm
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
