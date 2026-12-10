// src/pages/admin/AdminDashboard.tsx
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  getOverview,
  getAlertsBySite,
  getPriceTrends,
  getTopAlertProducts,
} from "@/api/admin";
import { listAlerts } from "@/api/alerts";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { formatDateTime } from "@/lib/format";

export default function AdminDashboard() {
  const overview = useQuery({
    queryKey: ["admin", "overview"],
    queryFn: getOverview,
    refetchInterval: 30_000,
  });
  const alertsBySite = useQuery({
    queryKey: ["admin", "alerts-by-site"],
    queryFn: () => getAlertsBySite(7),
  });
  const trends = useQuery({
    queryKey: ["admin", "price-trends"],
    queryFn: () => getPriceTrends(14),
  });
  const topAlerts = useQuery({
    queryKey: ["admin", "top-alerts"],
    queryFn: () => getTopAlertProducts(5),
  });
  const recentAlerts = useQuery({
    queryKey: ["admin", "recent-alerts"],
    queryFn: () => listAlerts({ page: 1, page_size: 5, is_resolved: false }),
    refetchInterval: 15_000,
  });

  const o = overview.data;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-text-primary">Dashboard</h1>
        <p className="text-sm text-text-muted mt-1">
          Live overview of your catalog and alerts
        </p>
      </header>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat
          label="Products"
          value={o?.products ?? 0}
          badge={`${o?.in_stock ?? 0} in stock`}
          tone="brand"
        />
        <Stat
          label="Open alerts"
          value={o?.open_alerts ?? 0}
          badge={`+${o?.alerts_24h ?? 0} today`}
          tone="warning"
        />
        <Stat
          label="Registered users"
          value={o?.users ?? 0}
          badge="live"
          tone="success"
        />
        <Stat
          label="Price changes (24h)"
          value={o?.price_changes_24h ?? 0}
          badge="since yesterday"
          tone="gray"
        />
      </div>

      {/* Two-column area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-text-primary">
                Price drops vs increases (14d)
              </h2>
              <Badge tone="brand">trend</Badge>
            </div>
            {trends.data && trends.data.length > 0 ? (
              <TrendChart data={trends.data} />
            ) : (
              <p className="text-sm text-text-muted">
                {trends.isLoading ? "Loading…" : "No data yet."}
              </p>
            )}
          </Card>
        </div>

        <div>
          <Card>
            <h2 className="text-sm font-semibold text-text-primary mb-3">
              Alerts by site (7d)
            </h2>
            {alertsBySite.data && alertsBySite.data.length > 0 ? (
              <ul className="space-y-2.5">
                {alertsBySite.data.map((row) => (
                  <li
                    key={row.site}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="capitalize">{row.site}</span>
                    <span className="text-text-muted">
                      {row.open} open / {row.total}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-text-muted">
                {alertsBySite.isLoading ? "Loading…" : "No alerts."}
              </p>
            )}
          </Card>
        </div>
      </div>

      {/* Two-column area 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-text-primary">
              Recent open alerts
            </h2>
            <Link
              to="/admin/alerts"
              className="text-xs text-brand-700 hover:underline"
            >
              View all
            </Link>
          </div>
          {recentAlerts.data && recentAlerts.data.items.length > 0 ? (
            <ul className="divide-y divide-border-subtle">
              {recentAlerts.data.items.map((a) => (
                <li
                  key={a.id}
                  className="py-2.5 flex items-center justify-between text-sm"
                >
                  <div>
                    <span className="font-medium">
                      {a.alert_type ?? "Alert"}
                    </span>{" "}
                    <span className="text-text-muted">
                      on {a.site ?? "unknown"}
                    </span>
                  </div>
                  <span className="text-xs text-text-muted">
                    {formatDateTime(a.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-text-muted">
              {recentAlerts.isLoading ? "Loading…" : "No open alerts."}
            </p>
          )}
        </Card>

        <Card>
          <h2 className="text-sm font-semibold text-text-primary mb-3">
            Top alerted products (30d)
          </h2>
          {topAlerts.data && topAlerts.data.length > 0 ? (
            <ul className="divide-y divide-border-subtle">
              {topAlerts.data.map((p) => (
                <li
                  key={p.product_id}
                  className="py-2.5 flex items-center justify-between text-sm"
                >
                  <Link
                    to={`/products/${p.product_id}`}
                    className="truncate max-w-[70%] text-text-primary hover:text-brand-700"
                  >
                    {p.name}
                  </Link>
                  <Badge tone="warning">{p.alerts}</Badge>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-text-muted">
              {topAlerts.isLoading ? "Loading…" : "No alerts."}
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  badge,
  tone = "gray",
}: {
  label: string;
  value: number | undefined;
  badge?: string;
  tone?: "gray" | "brand" | "success" | "warning" | "danger";
}) {
  return (
    <Card>
      <div className="text-xs font-semibold text-text-muted uppercase tracking-wider">
        {label}
      </div>
      <div className="mt-1.5 flex items-baseline gap-2">
        <span className="text-2xl font-semibold text-text-primary tabular-nums">
          {value ?? 0}
        </span>
        {badge && <Badge tone={tone}>{badge}</Badge>}
      </div>
    </Card>
  );
}

function TrendChart({
  data,
}: {
  data: { day: string; drops: number; increases: number }[];
}) {
  const hasData = data.some((d) => d.drops > 0 || d.increases > 0);
  const max = Math.max(
    1,
    ...data.map((d) => Math.max(d.drops, d.increases)),
  );

  if (!hasData) {
    return (
      <div className="py-12 text-center text-sm text-text-muted">
        No price changes in this period.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-4 text-xs text-text-muted">
        <span className="flex items-center gap-1.5">
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{ backgroundColor: "#dc2626" }}
          />
          Drops
        </span>
        <span className="flex items-center gap-1.5">
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{ backgroundColor: "#d97706" }}
          />
          Increases
        </span>
      </div>

      {/* The chart body has a FIXED height so % heights resolve correctly */}
      <div
        className="flex items-end gap-1 w-full"
        style={{ height: 120 }}
      >
        {data.map((d) => (
          <div
            key={d.day}
            className="flex flex-col items-center justify-end flex-1 min-w-0 gap-0.5 h-full"
            title={`${d.day}: ${d.drops} drops, ${d.increases} increases`}
          >
            {d.drops > 0 ? (
              <div
                className="w-full rounded-sm"
                style={{
                  backgroundColor: "#dc2626",
                  height: `${Math.max((d.drops / max) * 100, 4)}%`,
                  minHeight: 3,
                }}
              />
            ) : null}
            {d.increases > 0 ? (
              <div
                className="w-full rounded-sm"
                style={{
                  backgroundColor: "#d97706",
                  height: `${Math.max((d.increases / max) * 100, 4)}%`,
                  minHeight: 3,
                }}
              />
            ) : null}
          </div>
        ))}
      </div>

      <div className="flex justify-between text-[10px] text-text-muted">
        <span>{data[0]?.day}</span>
        <span>{data[data.length - 1]?.day}</span>
      </div>
    </div>
  );
}