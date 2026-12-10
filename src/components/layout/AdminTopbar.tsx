// src/components/layout/AdminTopbar.tsx
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import Badge from "@/components/ui/Badge";
import { NotificationBell } from "@/components/notifications/NotificationBell";

export default function AdminTopbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className="bg-surface-elevated border-b border-border-subtle sticky top-0 z-30">
      <div className="px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3 text-sm text-text-muted">
          <span>Admin</span>
          <span className="text-text-secondary">/</span>
          <span className="text-text-primary font-medium">
            Console
          </span>
        </div>

        <div className="flex items-center gap-3">
          <NotificationBell />

          <details className="relative">
            <summary className="list-none cursor-pointer flex items-center gap-2 px-2 py-1 rounded-md hover:bg-surface-overlay">
              <span className="h-8 w-8 rounded-full bg-brand-600 text-white flex items-center justify-center text-xs font-semibold">
                {(user?.email?.[0] ?? "?").toUpperCase()}
              </span>
              <span className="hidden sm:block text-sm text-text-primary">
                {user?.email}
              </span>
            </summary>
            <div className="absolute right-0 mt-2 w-56 rounded-lg border border-border-subtle bg-surface-elevated shadow-lg overflow-hidden z-40">
              <div className="px-3 py-2 border-b border-border-subtle">
                <div className="text-sm text-text-primary truncate">{user?.email}</div>
                {user?.role && (
                  <Badge tone={user.role === "superadmin" ? "danger" : "warning"}>
                    {user.role}
                  </Badge>
                )}
              </div>
              <Link to="/account" className="block px-3 py-2 text-sm hover:bg-surface-overlay">
                My account
              </Link>
              <Link to="/" className="block px-3 py-2 text-sm hover:bg-surface-overlay">
                Shopper view
              </Link>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="w-full text-left px-3 py-2 text-sm text-danger-600 hover:bg-surface-overlay border-t border-border-subtle"
              >
                Sign out
              </button>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}