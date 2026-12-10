// src/components/layout/AdminSidebar.tsx
import { NavLink } from "react-router-dom";
import clsx from "clsx";
import { useAuth } from "@/hooks/useAuth";

const baseItems = [
  { to: "/admin",            label: "Dashboard",  icon: <IconDashboard />, end: true },
  { to: "/admin/products",   label: "Products",   icon: <IconBox /> },
  { to: "/admin/alerts",     label: "Alerts",     icon: <IconBell /> },
  { to: "/admin/analytics",  label: "Analytics",  icon: <IconChart /> },
  { to: "/admin/users",      label: "Users",      icon: <IconUsers /> },
];

const superItems = [
  { to: "/super",            label: "Super Dashboard", icon: <IconSpark />, end: true },
  { to: "/super/matching",   label: "Matching",        icon: <IconLink /> },
  { to: "/super/backfill",   label: "Backfill",        icon: <IconDatabase /> },
  { to: "/super/audit",      label: "Audit",           icon: <IconShield /> },
];

export default function AdminSidebar() {
  const { isSuperAdmin } = useAuth();

  return (
    <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 border-r border-border-subtle bg-surface-elevated min-h-screen">
      <div className="px-5 py-4 border-b border-border-subtle">
        <div className="text-xs font-semibold text-text-muted uppercase tracking-wider">
          Console
        </div>
        <div className="text-sm font-semibold text-text-primary mt-1">
          Price Monitor
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        <SectionLabel>Overview</SectionLabel>
        {baseItems.map((item) => (
          <SidebarLink key={item.to} item={item} />
        ))}

        {isSuperAdmin && (
          <>
            <SectionLabel className="mt-5">Super Admin</SectionLabel>
            {superItems.map((item) => (
              <SidebarLink key={item.to} item={item} />
            ))}
          </>
        )}
      </nav>

      <div className="p-3 border-t border-border-subtle">
        <NavLink
          to="/"
          className="flex items-center gap-2 px-3 py-2 text-xs text-text-muted hover:text-text-primary"
        >
          <IconArrowLeft />
          Shopper view
        </NavLink>
      </div>
    </aside>
  );
}

function SidebarLink({ item }: { item: any }) {
  return (
    <NavLink
      to={item.to}
      end={item.end ?? false}
      className={({ isActive }) =>
        clsx(
          "flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors",
          isActive
            ? "bg-brand-600 text-white shadow-sm"
            : "text-text-secondary hover:text-text-primary hover:bg-surface-overlay",
        )
      }
    >
      <span className="shrink-0">{item.icon}</span>
      {item.label}
    </NavLink>
  );
}

function SectionLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={clsx(
        "px-3 pt-2 pb-1 text-[10px] font-semibold text-text-muted uppercase tracking-wider",
        className,
      )}
    >
      {children}
    </div>
  );
}

// ── Inline icons ─────────────────────────────────────
const i = "h-4 w-4";
function IconDashboard() { return <svg className={i} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="9" /><rect x="14" y="3" width="7" height="5" /><rect x="14" y="12" width="7" height="9" /><rect x="3" y="16" width="7" height="5" /></svg>; }
function IconBox() { return <svg className={i} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M3 7l9-4 9 4v10l-9 4-9-4V7z" /><path d="M3 7l9 4 9-4M12 11v10" /></svg>; }
function IconBell() { return <svg className={i} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></svg>; }
function IconChart() { return <svg className={i} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18" /><path d="M7 15l4-4 4 3 5-6" /></svg>; }
function IconUsers() { return <svg className={i} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>; }
function IconSpark() { return <svg className={i} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v6l4 2-4 2v6M8 4l-3 3 3 3M16 4l3 3-3 3" /></svg>; }
function IconLink() { return <svg className={i} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></svg>; }
function IconDatabase() { return <svg className={i} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0" /></svg>; }
function IconShield() { return <svg className={i} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>; }
function IconArrowLeft() { return <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>; }