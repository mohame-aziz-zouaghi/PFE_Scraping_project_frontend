// src/hooks/useMe.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  changeEmail,
  changePassword,
  deleteAccount,
  getMe,
  listActivity,
  listSessions,
  removeAvatar,
  revokeAllOtherSessions,
  revokeSession,
  updatePreferences,
  updateProfile,
  uploadAvatar,
  type ActivityRow,
  type Me,
  type SessionRow,
  type UpdatePreferencesInput,
  type UpdateProfileInput,
} from "@/api/me";
import { useAuthStore } from "@/store/auth";
import type { User } from "@/api/auth";

const ME_KEY = ["me"] as const;
const SESSIONS_KEY = ["me", "sessions"] as const;
const ACTIVITY_KEY = ["me", "activity"] as const;

// ── Tiny toast — no dependency ─────────────────────────
function toast(message: string, kind: "success" | "error" = "success") {
  if (typeof window === "undefined") return;
  const el = document.createElement("div");
  el.textContent = message;
  el.style.cssText = [
    "position:fixed",
    "bottom:20px",
    "left:50%",
    "transform:translateX(-50%)",
    "padding:10px 16px",
    "border-radius:8px",
    "color:#fff",
    "font-size:14px",
    "z-index:9999",
    "box-shadow:0 4px 12px rgba(0,0,0,0.15)",
    "pointer-events:none",
    "transition:opacity 200ms",
    `background:${kind === "error" ? "#dc2626" : "#0d9488"}`,
  ].join(";");
  document.body.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    setTimeout(() => el.remove(), 250);
  }, 2800);
}

/**
 * Merge a fresh Me into the cached User.
 * This is the only place where Me.tier and User.tier are
 * bridged — the two interfaces are kept identical so the
 * merge is a straight copy.
 */
function mergeMeIntoUser(user: User, me: Me): User {
  return {
    ...user,
    email: me.email,
    username: me.username,
    display_name: me.display_name,
    avatar_url: me.avatar_url,
    role: me.role,
    tier: me.tier,
    is_active: me.is_active,
    is_verified: me.is_verified,
  };
}

export function useMe() {
  const queryClient = useQueryClient();

  const query = useQuery<Me>({
    queryKey: ME_KEY,
    queryFn: getMe,
    staleTime: 30_000,
  });

  const invalidateMe = () =>
    queryClient.invalidateQueries({ queryKey: ME_KEY });

  const syncStore = (me: Me) => {
    const store = useAuthStore.getState();
    if (store.user && store.user.id === me.id) {
      useAuthStore.setState({
        user: mergeMeIntoUser(store.user, me),
      });
    }
  };

  const updateProfileMut = useMutation({
    mutationFn: (input: UpdateProfileInput) => updateProfile(input),
    onSuccess: (me) => {
      queryClient.setQueryData(ME_KEY, me);
      syncStore(me);
      toast("Profile updated");
    },
    onError: (e: any) => toast(e?.message || "Could not update profile", "error"),
  });

  const updatePreferencesMut = useMutation({
    mutationFn: (input: UpdatePreferencesInput) => updatePreferences(input),
    onSuccess: (me) => {
      queryClient.setQueryData(ME_KEY, me);
      syncStore(me);
      toast("Preferences saved");
    },
    onError: (e: any) => toast(e?.message || "Could not save preferences", "error"),
  });

  const uploadAvatarMut = useMutation({
    mutationFn: (dataUrl: string) => uploadAvatar(dataUrl),
    onSuccess: () => invalidateMe(),
    onError: (e: any) => toast(e?.message || "Could not upload avatar", "error"),
  });

  const removeAvatarMut = useMutation({
    mutationFn: removeAvatar,
    onSuccess: (me) => {
      queryClient.setQueryData(ME_KEY, me);
      syncStore(me);
      toast("Avatar removed");
    },
    onError: (e: any) => toast(e?.message || "Could not remove avatar", "error"),
  });

  const changeEmailMut = useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      changeEmail(email, password),
    onSuccess: (me) => {
      queryClient.setQueryData(ME_KEY, me);
      syncStore(me);
      toast("Email updated — please re-verify your inbox");
    },
    onError: (e: any) => toast(e?.message || "Could not update email", "error"),
  });

  const changePasswordMut = useMutation({
    mutationFn: ({ current, next }: { current: string; next: string }) =>
      changePassword(current, next),
    onSuccess: () => {
      toast("Password changed — other devices were signed out");
    },
    onError: (e: any) => toast(e?.message || "Could not change password", "error"),
  });

  const deleteAccountMut = useMutation({
    mutationFn: (currentPassword: string) => deleteAccount(currentPassword),
    onSuccess: () => {
      toast("Account deleted");
      window.location.href = "/";
    },
    onError: (e: any) => toast(e?.message || "Could not delete account", "error"),
  });

  return {
    ...query,
    updateProfile: updateProfileMut.mutateAsync,
    updatePreferences: updatePreferencesMut.mutateAsync,
    uploadAvatar: uploadAvatarMut.mutateAsync,
    removeAvatar: removeAvatarMut.mutateAsync,
    changeEmail: changeEmailMut.mutateAsync,
    changePassword: changePasswordMut.mutateAsync,
    deleteAccount: deleteAccountMut.mutateAsync,
    isSaving:
      updateProfileMut.isPending ||
      updatePreferencesMut.isPending ||
      changeEmailMut.isPending ||
      changePasswordMut.isPending,
  };
}

export function useMySessions() {
  const queryClient = useQueryClient();

  const query = useQuery<SessionRow[]>({
    queryKey: SESSIONS_KEY,
    queryFn: listSessions,
    staleTime: 10_000,
  });

  const revokeMut = useMutation({
    mutationFn: (id: string) => revokeSession(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SESSIONS_KEY });
      toast("Session revoked");
    },
    onError: (e: any) => toast(e?.message || "Could not revoke session", "error"),
  });

  const revokeAllMut = useMutation({
    mutationFn: revokeAllOtherSessions,
    onSuccess: (r) => {
      queryClient.invalidateQueries({ queryKey: SESSIONS_KEY });
      toast(`Signed out ${r.revoked} other session(s)`);
    },
    onError: (e: any) => toast(e?.message || "Could not sign out sessions", "error"),
  });

  return {
    ...query,
    revoke: revokeMut.mutateAsync,
    revokeAll: revokeAllMut.mutateAsync,
  };
}

export function useMyActivity(limit = 30) {
  return useQuery<ActivityRow[]>({
    queryKey: [...ACTIVITY_KEY, limit],
    queryFn: () => listActivity(limit),
    staleTime: 30_000,
  });
}