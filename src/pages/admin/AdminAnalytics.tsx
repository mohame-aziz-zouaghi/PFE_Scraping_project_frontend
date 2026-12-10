// src/pages/admin/AdminAnalytics.tsx
import { useQuery } from "@tanstack/react-query";
import {
  getPriceTrends,
  getSiteComparison,
  getTopAlertProducts,
} from "@/api/admin";
import Card from "@/components/ui/Card";
import { formatPrice } from "@/lib/format";

export default function AdminAnalytics() {
  const trends = useQuery({
    queryKey: ["admin", "price-trends", 30],
    queryFn: () => getPriceTrends(30),
  });
  const sites = useQuery({
    queryKey: ["admin", "site-comparison"],
    queryFn: getSiteComparison,
  });
  const topAlerts = useQuery({
    queryKey: ["admin", "top-alerts", 15],
    queryFn: () => getTopAlertProducts(15),
  });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-text-primary">Analytics</h1>
        <p className="text-sm text-text-muted mt-1">
          Price trends and volatility across the catalog
        </p>
      </header>

      <Card>
        <h2 className="text-sm font-semibold text-text-primary mb-4">
          Price changes (30d)
        </h2>
        {trends.data && trends.data.length > 0 ? (
          <BarChart data={trends.data} />
        ) : (
          <p className="text-sm text-text-muted">No data yet.</p>
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-sm font-semibold text-text-primary mb-4">
            Site comparison
          </h2>
          {sites.data && sites.data.length > 0 ? (
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-text-secondary">
                  <th className="pb-2 font-medium">Site</th>
                  <th className="pb-2 font-medium text-right">Products</th>
                  <th className="pb-2 font-medium text-right">Avg price</th>
                  <th className="pb-2 font-medium text-right">In stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {sites.data.map((s) => (
                  <tr key={s.site}>
                    <td className="py-2 capitalize">{s.site}</td>
                    <td className="py-2 text-right tabular-nums">{s.products}</td>
                    <td className="py-2 text-right tabular-nums">{formatPrice(s.avg_price)}</td>
                    <td className="py-2 text-right tabular-nums">{s.in_stock}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-sm text-text-muted">No data.</p>
          )}
        </Card>

        <Card>
          <h2 className="text-sm font-semibold text-text-primary mb-4">
            Top alerted products (30d)
          </h2>
          {topAlerts.data && topAlerts.data.length > 0 ? (
            <ul className="divide-y divide-border-subtle">
              {topAlerts.data.map((p) => (
                <li key={p.product_id} className="py-2 flex items-center justify-between text-sm">
                  <span className="truncate max-w-[70%]">{p.name}</span>
                  <span className="text-text-muted">{p.alerts} alerts</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-text-muted">No alerts.</p>
          )}
        </Card>
      </div>
    </div>
  );
}

function BarChart({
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

      <div
        className="flex items-end gap-0.5 w-full"
        style={{ height: 160 }}
      >
        {data.map((d) => (
          <div
            key={d.day}
            className="flex flex-col items-center justify-end flex-1 min-w-0"
            title={`${d.day}: ${d.drops} drops, ${d.increases} increases`}
          >
            {d.drops > 0 ? (
              <div
                className="w-full rounded-sm mb-0.5"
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