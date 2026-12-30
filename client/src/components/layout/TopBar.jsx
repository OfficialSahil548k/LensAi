import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, LogOut, Settings } from "lucide-react";
import CreditBadge from "../common/CreditBadge";
import { useAuth } from "../../context/AuthContext";

export default function TopBar({ title, onMenuClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setMenuOpen(false);
    navigate("/", { replace: true });
    await logout();
  };

  return (
    <header className="h-14 bg-surface border-b border-border px-4 lg:px-6 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-lg border border-border text-on-surface-variant hover:bg-surface-subtle cursor-pointer"
        >
          <Menu className="w-4 h-4" />
        </button>
        <h1 className="text-base font-semibold text-on-surface">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        <CreditBadge />

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="User profile menu"
            aria-expanded={menuOpen}
            className="flex items-center rounded-full focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            {user?.profilePicture ? (
              <img
                src={user.profilePicture}
                alt={user.name}
                className="w-8 h-8 rounded-full object-cover border border-border"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-secondary text-on-secondary text-xs font-semibold flex items-center justify-center border border-border">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
            )}
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-52 bg-surface border border-border rounded-xl shadow-lg py-1.5 z-40">
              <div className="px-3 py-2 border-b border-border">
                <p className="text-xs font-semibold text-on-surface truncate">{user?.name}</p>
                <p className="text-[11px] text-muted-gray truncate">{user?.email}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  navigate("/settings");
                }}
                className="w-full px-3 py-2 text-left text-xs text-on-surface hover:bg-surface-subtle flex items-center gap-2 cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5 text-on-surface-variant" />
                Account Settings
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full px-3 py-2 text-left text-xs text-error hover:bg-[#FFEDEC] flex items-center gap-2 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
