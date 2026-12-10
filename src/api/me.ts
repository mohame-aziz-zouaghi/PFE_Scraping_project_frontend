// src/api/me.ts
import { api } from "./client";

export interface Me {
  id: string;
  email: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  phone: string | null;
  locale: string;
  timezone: string;

  role: "user" | "admin" | "superadmin";
  tier: "free" | "paid" | "admin";
  is_active: boolean;
  is_verified: boolean;
  email_verified_at: string | null;

  last_login_at: string | null;
  last_seen_at: string | null;
  login_count: number;
  created_at: string;

  notify_email: boolean;
  notify_push: boolean;
  alert_threshold_pct: number;
  theme: "system" | "light" | "dark";
}

export interface UpdateProfileInput {
  display_name?: string | null;
  avatar_url?: string | null;
  phone?: string | null;
  locale?: string;
  timezone?: string;
  theme?: "system" | "light" | "dark";
}

export interface UpdatePreferencesInput {
  notify_email?: boolean;
  notify_push?: boolean;
  alert_threshold_pct?: number;
}

export interface SessionRow {
  id: string;
  user_agent: string | null;
  ip: string | null;
  created_at: string;
  last_used_at: string | null;
  expires_at: string;
  is_current: boolean;
}

export interface ActivityRow {
  id: number;
  action: string;
  ip: string | null;
  user_agent: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export async function getMe(): Promise<Me> {
  return api.get<Me>("/me");
}

export async function updateProfile(
  input: UpdateProfileInput,
): Promise<Me> {
  return api.patch<Me>("/me", input);
}

export async function updatePreferences(
  input: UpdatePreferencesInput,
): Promise<Me> {
  return api.patch<Me>("/me/preferences", input);
}

export async function uploadAvatar(
  dataUrl: string,
): Promise<{ avatar_url: string }> {
  return api.post<{ avatar_url: string }>("/me/avatar", {
    data_url: dataUrl,
  });
}

export async function removeAvatar(): Promise<Me> {
  return api.delete<Me>("/me/avatar");
}

export async function changeEmail(
  newEmail: string,
  currentPassword: string,
): Promise<Me> {
  return api.post<Me>("/me/email", {
    email: newEmail,
    current_password: currentPassword,
  });
}

export async function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  return api.post<void>("/me/password", {
    current_password: currentPassword,
    new_password: newPassword,
  });
}

export async function listSessions(): Promise<SessionRow[]> {
  return api.get<SessionRow[]>("/me/sessions");
}

export async function revokeSession(id: string): Promise<void> {
  return api.delete<void>(`/me/sessions/${id}`);
}

export async function revokeAllOtherSessions(): Promise<{ revoked: number }> {
  return api.delete<{ revoked: number }>("/me/sessions");
}

export async function listActivity(
  limit = 30,
  beforeId?: number,
): Promise<ActivityRow[]> {
  const query: Record<string, string | number | undefined> = { limit };
  if (beforeId !== undefined) query.before_id = beforeId;
  return api.get<ActivityRow[]>("/me/activity", { query });
}

export async function deleteAccount(
  currentPassword: string,
): Promise<void> {
  return api.delete<void>("/me", {
    body: {
      current_password: currentPassword,
      confirm: "DELETE",
    },
  } as any);
}