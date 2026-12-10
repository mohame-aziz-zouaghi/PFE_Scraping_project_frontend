// src/api/admin.ts
import { api } from "./client";

export interface Overview {
  products: number;
  in_stock: number;
  users: number;
  open_alerts: number;
  alerts_24h: number;
  price_changes_24h: number;
  canonicals: number;
  base_groups: number;
}

export interface AlertsBySite {
  site: string;
  open: number;
  total: number;
}

export interface PriceTrend {
  day: string;
  drops: number;
  increases: number;
}

export interface SiteComparison {
  site: string;
  products: number;
  avg_price: number;
  in_stock: number;
}

export interface TopAlertProduct {
  product_id: string;
  name: string;
  site: string;
  alerts: number;
}

export interface AdminUserRow {
  id: string;
  email: string;
  username: string;
  role: "user" | "moderator" | "admin" | "superadmin";
  tier: "free" | "paid" | "admin";
  is_active: boolean;
  is_verified: boolean;
  is_banned: boolean;
  banned_until: string | null;
  last_seen_at: string | null;
  created_at: string;
}


export interface MatchStats {
  candidates_found: number;
  auto_accepted: number;
  rule_rejected: number;
  variant_rejected: number;
  llm_checked: number;
  llm_accepted: number;
  llm_rejected: number;
  llm_errors: number;
  llm_deferred: number;
  cluster_rejected: number;
  variant_groups_created: number;
  products_grouped: number;
  base_groups_created: number;
  base_groups_updated: number;
  pairs_linked: number;
  integrity_errors: number;
  errors: number;
}

export interface RunMatchParams {
  max_distance?: number;
  max_candidates?: number;
  llm_budget?: number;
  clear_existing?: boolean;
  confirm?: string;
  sync?: boolean;
  destructive_token?: string;
}

export async function getOverview(): Promise<Overview> {
  return api.get<Overview>("/admin/analytics/overview");
}

export async function getAlertsBySite(days = 7): Promise<AlertsBySite[]> {
  return api.get<AlertsBySite[]>("/admin/analytics/alerts-by-site", {
    query: { days },
  });
}

export async function getPriceTrends(days = 30): Promise<PriceTrend[]> {
  return api.get<PriceTrend[]>("/admin/analytics/price-trends", {
    query: { days },
  });
}

export async function getSiteComparison(): Promise<SiteComparison[]> {
  return api.get<SiteComparison[]>("/admin/analytics/site-comparison");
}

export async function getTopAlertProducts(
  limit = 10,
): Promise<TopAlertProduct[]> {
  return api.get<TopAlertProduct[]>("/admin/analytics/top-alert-products", {
    query: { limit },
  });
}

export async function listAdminUsers(params: {
  page?: number;
  page_size?: number;
  search?: string;
  role?: string;
} = {}): Promise<{
  items: AdminUserRow[];
  total: number;
  page: number;
  page_size: number;
}> {
  const query: Record<string, string | number | undefined> = {};
  if (params.page !== undefined) query.page = params.page;
  if (params.page_size !== undefined) query.page_size = params.page_size;
  if (params.search) query.search = params.search;
  if (params.role) query.role = params.role;
  return api.get("/admin/users", { query });
}

export async function banUser(
  userId: string,
  body: { reason: string; until?: string; notes?: string },
): Promise<{ ok: true }> {
  return api.post<{ ok: true }>(`/admin/users/${userId}/ban`, body);
}

export async function unbanUser(userId: string): Promise<{ ok: true }> {
  return api.post<{ ok: true }>(`/admin/users/${userId}/unban`);
}




export async function runMatch(
  params: RunMatchParams,
): Promise<{ status: string; task_id?: string; stats?: MatchStats }> {
  const { destructive_token, ...query } = params;
  const headers: Record<string, string> = {};
  if (destructive_token) {
    headers["X-Admin-Destructive-Token"] = destructive_token;
  }
  const queryString = Object.entries(query)
    .filter(([, v]) => v !== undefined)
    .map(
      ([k, v]) =>
        `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`,
    )
    .join("&");
  return api.post(
    `/compare/match/run${queryString ? `?${queryString}` : ""}`,
    undefined,
    { headers },
  );
}

export async function getMatchStats(): Promise<MatchStats> {
  return api.get<MatchStats>("/compare/match/stats");
}