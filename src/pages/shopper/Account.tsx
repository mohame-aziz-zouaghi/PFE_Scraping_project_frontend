// src/pages/shopper/Account.tsx
import { useRef, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useMe, useMySessions, useMyActivity } from "@/hooks/useMe";
import { roleLabel } from "@/lib/roles";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import type { SessionRow, ActivityRow } from "@/api/me";

type Tab = "profile" | "security" | "notifications" | "sessions" | "privacy";

const TABS: { id: Tab; label: string; icon: JSX.Element }[] = [
  { id: "profile",       label: "Profile",       icon: <IconUser /> },
  { id: "security",      label: "Security",      icon: <IconShield /> },
  { id: "notifications", label: "Notifications", icon: <IconBell /> },
  { id: "sessions",      label: "Sessions",      icon: <IconDevices /> },
  { id: "privacy",       label: "Privacy",       icon: <IconTrash /> },
];

export default function Account() {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>("profile");

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-text-primary">Account</h1>
        <p className="text-sm text-text-muted mt-1">
          Manage your profile, security, and preferences
        </p>
      </header>

      <div className="flex items-center gap-4">
        <Avatar user={user} />
        <div>
          <div className="text-lg font-semibold text-text-primary">
            {user.display_name || user.username}
          </div>
          <div className="text-sm text-text-muted">{user.email}</div>
          <div className="mt-1 flex items-center gap-2">
            <Badge
              tone={
                user.role === "superadmin"
                  ? "danger"
                  : user.role === "admin"
                    ? "warning"
                    : "gray"
              }
            >
              {roleLabel(user.role)}
            </Badge>
            {user.is_verified && <Badge tone="success">Verified</Badge>}
          </div>
        </div>
      </div>

      <div className="border-b border-border-subtle overflow-x-auto">
        <nav className="flex gap-1 min-w-max" aria-label="Account sections">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={[
                "inline-flex items-center gap-2 px-3 py-2 text-sm rounded-t-md transition-colors",
                tab === t.id
                  ? "border-b-2 border-brand-600 text-brand-700 font-medium"
                  : "text-text-secondary hover:text-text-primary",
              ].join(" ")}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="space-y-6">
        {tab === "profile" && <ProfileTab />}
        {tab === "security" && <SecurityTab />}
        {tab === "notifications" && <NotificationsTab />}
        {tab === "sessions" && <SessionsTab />}
        {tab === "privacy" && <PrivacyTab />}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// Icons
// ═══════════════════════════════════════════════════════
const ICON = "h-4 w-4";
function IconUser() {
  return (<svg className={ICON} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>);
}
function IconShield() {
  return (<svg className={ICON} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>);
}
function IconBell() {
  return (<svg className={ICON} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></svg>);
}
function IconDevices() {
  return (<svg className={ICON} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" /><path d="M8 21h8M12 17v4" /></svg>);
}
function IconTrash() {
  return (<svg className={ICON} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /></svg>);
}
function IconCamera() {
  return (<svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="4" /></svg>);
}
function IconX() {
  return (<svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18M6 6l12 12" /></svg>);
}

// ═══════════════════════════════════════════════════════
// Avatar
// ═══════════════════════════════════════════════════════
function Avatar({ user }: { user: any }) {
  const { uploadAvatar, removeAvatar } = useMe();
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const onPick = async (file: File) => {
    if (!file.type.startsWith("image/")) return;
    if (file.size > 2 * 1024 * 1024) {
      window.alert("Avatar must be ≤ 2 MB");
      return;
    }
    setBusy(true);
    try {
      const dataUrl = await new Promise<string>((res, rej) => {
        const reader = new FileReader();
        reader.onload = () => res(reader.result as string);
        reader.onerror = rej;
        reader.readAsDataURL(file);
      });
      await uploadAvatar(dataUrl);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative">
      <div className="h-16 w-16 rounded-full bg-surface-overlay flex items-center justify-center overflow-hidden">
        {user.avatar_url ? (
          <img src={user.avatar_url} alt="" className="h-full w-full object-cover" />
        ) : (
          <IconUser />
        )}
      </div>
      <div className="absolute -bottom-1 -right-1 flex gap-1">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="h-7 w-7 rounded-full bg-brand-600 text-white flex items-center justify-center hover:bg-brand-700 disabled:opacity-50"
          title="Change avatar"
        >
          <IconCamera />
        </button>
        {user.avatar_url && (
          <button
            type="button"
            onClick={() => void removeAvatar()}
            className="h-7 w-7 rounded-full bg-surface-overlay border border-border-subtle flex items-center justify-center"
            title="Remove avatar"
          >
            <IconX />
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void onPick(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// Profile
// ═══════════════════════════════════════════════════════
function ProfileTab() {
  const { data, updateProfile, isSaving } = useMe();
  const me = data;                                   // ← explicit narrowing

  const [displayName, setDisplayName] = useState(me?.display_name ?? "");
  const [phone, setPhone] = useState(me?.phone ?? "");
  const [locale, setLocale] = useState(me?.locale ?? "en");
  const [timezone, setTimezone] = useState(me?.timezone ?? "Africa/Tunis");
  const [theme, setTheme] = useState<"system" | "light" | "dark">(
    (me?.theme as any) ?? "system",
  );

  if (!me) return <LoadingCard />;

  const dirty =
    displayName !== (me.display_name ?? "") ||
    phone !== (me.phone ?? "") ||
    locale !== me.locale ||
    timezone !== me.timezone ||
    theme !== me.theme;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      display_name: displayName || null,
      phone: phone || null,
      locale,
      timezone,
      theme,
    });
  };

  return (
    <Card>
      <form onSubmit={submit} className="space-y-5">
        <SectionTitle title="Personal information" subtitle="How you appear to other users" />
        <Field label="Username">
          <input value={me.username} disabled className="input disabled:opacity-60" />
          <Help>Usernames cannot be changed.</Help>
        </Field>
        <Field label="Display name">
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            maxLength={150}
            placeholder="Your name"
            className="input"
          />
        </Field>
        <Field label="Phone">
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+216 …"
            className="input"
          />
        </Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Language">
            <select value={locale} onChange={(e) => setLocale(e.target.value)} className="input">
              <option value="en">English</option>
              <option value="fr">Français</option>
              <option value="ar">العربية</option>
            </select>
          </Field>
          <Field label="Timezone">
            <select value={timezone} onChange={(e) => setTimezone(e.target.value)} className="input">
              <option value="Africa/Tunis">Africa/Tunis</option>
              <option value="Europe/Paris">Europe/Paris</option>
              <option value="UTC">UTC</option>
            </select>
          </Field>
        </div>
        <Field label="Theme">
          <div className="flex gap-2">
            {(["system", "light", "dark"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTheme(t)}
                className={[
                  "px-3 py-1.5 rounded-md text-sm border",
                  theme === t
                    ? "border-brand-600 bg-brand-50 text-brand-700"
                    : "border-border-subtle text-text-secondary hover:text-text-primary",
                ].join(" ")}
              >
                {t[0].toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
        </Field>
        <Actions>
          <button type="submit" disabled={!dirty || isSaving} className="btn-primary">
            {isSaving ? "Saving…" : "Save changes"}
          </button>
        </Actions>
      </form>
    </Card>
  );
}

// ═══════════════════════════════════════════════════════
// Security
// ═══════════════════════════════════════════════════════
function SecurityTab() {
  const { data, changeEmail, changePassword, isSaving } = useMe();
  const me = data;

  const [email, setEmail] = useState("");
  const [emailPw, setEmailPw] = useState("");
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");

  if (!me) return <LoadingCard />;

  const pwValid =
    newPw.length >= 8 && newPw === confirmPw && currentPw.length > 0;

  return (
    <div className="space-y-6">
      <Card>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await changeEmail({ email, password: emailPw });
            setEmail("");
            setEmailPw("");
          }}
          className="space-y-4"
        >
          <SectionTitle title="Email address" subtitle="Changing email requires re-verification" />
          <Field label="Current email">
            <input value={me.email} disabled className="input disabled:opacity-60" />
          </Field>
          <Field label="New email">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input"
            />
          </Field>
          <Field label="Current password">
            <input type="password" value={emailPw} onChange={(e) => setEmailPw(e.target.value)} className="input" />
          </Field>
          <Actions>
            <button type="submit" disabled={!email || !emailPw || isSaving} className="btn-primary">
              Update email
            </button>
          </Actions>
        </form>
      </Card>

      <Card>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await changePassword({ current: currentPw, next: newPw });
            setCurrentPw("");
            setNewPw("");
            setConfirmPw("");
          }}
          className="space-y-4"
        >
          <SectionTitle title="Password" subtitle="Changing password signs out other devices" />
          <Field label="Current password">
            <input type="password" value={currentPw} onChange={(e) => setCurrentPw(e.target.value)} className="input" />
          </Field>
          <Field label="New password">
            <input type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} className="input" />
            <Help>At least 8 characters.</Help>
          </Field>
          <Field label="Confirm new password">
            <input type="password" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} className="input" />
            {confirmPw && confirmPw !== newPw && <Help>Passwords do not match.</Help>}
          </Field>
          <Actions>
            <button type="submit" disabled={!pwValid || isSaving} className="btn-primary">
              Change password
            </button>
          </Actions>
        </form>
      </Card>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// Notifications
// ═══════════════════════════════════════════════════════
function NotificationsTab() {
  const { data, updatePreferences, isSaving } = useMe();
  const me = data;

  if (!me) return <LoadingCard />;

  return (
    <Card>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const data = new FormData(form);
          await updatePreferences({
            notify_email: data.get("notify_email") === "on",
            notify_push: data.get("notify_push") === "on",
            alert_threshold_pct: Number(data.get("alert_threshold_pct")),
          });
        }}
        className="space-y-5"
      >
        <SectionTitle title="Notification preferences" subtitle="Choose how and when we contact you" />

        <Toggle
          name="notify_email"
          label="Email notifications"
          description="Price drops, back-in-stock alerts, weekly digests"
          defaultChecked={me.notify_email}
        />
        <Toggle
          name="notify_push"
          label="Push notifications"
          description="Real-time alerts on this device"
          defaultChecked={me.notify_push}
        />

        <Field label={`Minimum price change to alert (${me.alert_threshold_pct}%)`}>
          <input
            type="range"
            name="alert_threshold_pct"
            min={0}
            max={50}
            step={1}
            defaultValue={me.alert_threshold_pct}
            className="w-full"
          />
          <Help>Only alert when a tracked price changes by at least this much.</Help>
        </Field>

        <Actions>
          <button type="submit" disabled={isSaving} className="btn-primary">
            Save preferences
          </button>
        </Actions>
      </form>
    </Card>
  );
}

// ═══════════════════════════════════════════════════════
// Sessions
// ═══════════════════════════════════════════════════════
function SessionsTab() {
  const { data, isLoading, revoke, revokeAll } = useMySessions();

  if (isLoading) return <LoadingCard />;

  const sessions: SessionRow[] = data ?? [];

  return (
    <Card>
      <SectionTitle title="Active sessions" subtitle="Devices currently signed into your account" />
      <ul className="divide-y divide-border-subtle">
        {sessions.map((s: SessionRow) => (
          <li key={s.id} className="py-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm text-text-primary truncate">
                {s.user_agent || "Unknown device"}
                {s.is_current && (
                  <span className="ml-2 text-xs px-1.5 py-0.5 rounded bg-brand-50 text-brand-700">
                    This device
                  </span>
                )}
              </div>
              <div className="text-xs text-text-muted mt-0.5">
                {s.ip || "—"} · Signed in {new Date(s.created_at).toLocaleString()}
              </div>
            </div>
            {!s.is_current && (
              <button
                type="button"
                onClick={() => void revoke(s.id)}
                className="text-xs text-danger-600 hover:underline"
              >
                Revoke
              </button>
            )}
          </li>
        ))}
        {sessions.length === 0 && (
          <li className="py-3 text-sm text-text-muted">No active sessions.</li>
        )}
      </ul>
      <Actions>
        <button type="button" onClick={() => void revokeAll()} className="btn-secondary">
          Sign out all other devices
        </button>
      </Actions>
    </Card>
  );
}

// ═══════════════════════════════════════════════════════
// Privacy
// ═══════════════════════════════════════════════════════
function PrivacyTab() {
  const { data, deleteAccount } = useMe();
  const me = data;
  const { data: activity } = useMyActivity(10);

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  if (!me) return <LoadingCard />;

  const canDelete = password.length > 0 && confirm === "DELETE";
  const rows: ActivityRow[] = activity ?? [];

  return (
    <div className="space-y-6">
      <Card>
        <SectionTitle title="Recent activity" subtitle="Last 10 events on your account" />
        <ul className="divide-y divide-border-subtle">
          {rows.map((a: ActivityRow) => (
            <li key={a.id} className="py-2 flex items-start justify-between text-sm">
              <div>
                <div className="text-text-primary">{a.action}</div>
                <div className="text-xs text-text-muted">
                  {a.ip || "—"} · {new Date(a.created_at).toLocaleString()}
                </div>
              </div>
            </li>
          ))}
          {rows.length === 0 && (
            <li className="py-2 text-sm text-text-muted">No activity yet.</li>
          )}
        </ul>
      </Card>

      <Card>
        <div className="rounded-md border border-danger-200 bg-danger-50 p-4">
          <h3 className="font-semibold text-danger-800">Delete account</h3>
          <p className="text-sm text-danger-700 mt-1">
            This action anonymises your profile, removes your wishlist, and
            signs out all sessions. It cannot be undone from the UI.
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              try {
                await deleteAccount(password);
              } finally {
                setBusy(false);
              }
            }}
            className="mt-4 space-y-3"
          >
            <Field label="Password">
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input" />
            </Field>
            <Field label='Type "DELETE" to confirm'>
              <input value={confirm} onChange={(e) => setConfirm(e.target.value)} className="input" />
            </Field>
            <button
              type="submit"
              disabled={!canDelete || busy}
              className="px-4 py-2 rounded-md bg-danger-600 text-white text-sm font-medium hover:bg-danger-700 disabled:opacity-50"
            >
              {busy ? "Deleting…" : "Permanently delete my account"}
            </button>
          </form>
        </div>
      </Card>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// Small UI helpers
// ═══════════════════════════════════════════════════════
function LoadingCard() {
  return (
    <Card>
      <div className="animate-pulse space-y-3">
        <div className="h-4 w-1/3 bg-surface-overlay rounded" />
        <div className="h-10 bg-surface-overlay rounded" />
        <div className="h-10 bg-surface-overlay rounded" />
      </div>
    </Card>
  );
}

function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div>
      <h2 className="text-base font-semibold text-text-primary">{title}</h2>
      {subtitle && <p className="text-xs text-text-muted mt-0.5">{subtitle}</p>}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-text-muted uppercase tracking-wide">
        {label}
      </label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

function Help({ children }: { children: React.ReactNode }) {
  return <p className="mt-1 text-xs text-text-muted">{children}</p>;
}

function Actions({ children }: { children: React.ReactNode }) {
  return <div className="flex justify-end gap-2 pt-2">{children}</div>;
}

function Toggle({
  name,
  label,
  description,
  defaultChecked,
}: {
  name: string;
  label: string;
  description: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex items-start gap-3 cursor-pointer">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="mt-1 h-4 w-4 rounded border-border-subtle"
      />
      <div>
        <div className="text-sm text-text-primary font-medium">{label}</div>
        <div className="text-xs text-text-muted">{description}</div>
      </div>
    </label>
  );
}