// src/pages/superadmin/SuperDashboard.tsx
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getMatchStats, type MatchStats } from "@/api/admin";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

export default function SuperDashboard() {
  const [liveStats, setLiveStats] = useState<MatchStats | null>(null);

  // Fetch initial stats
  const query = useQuery<MatchStats>({
    queryKey: ["super", "match-stats"],
    queryFn: getMatchStats,
  });

  // Open WebSocket for real-time updates
  useEffect(() => {
    const ws = new WebSocket(
      `${import.meta.env.VITE_WS_BASE_URL || "ws://localhost:8000"}/ws/super/stats`
    );

    ws.onopen = () => {
      console.log("[SuperDashboard] WebSocket connected");
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "stats_update") {
          setLiveStats((prev) => ({ ...prev, ...data.payload }));
        }
      } catch (err) {
        console.error("[SuperDashboard] Failed to parse WS message", err);
      }
    };

    ws.onerror = (err) => {
      console.error("[SuperDashboard] WebSocket error", err);
    };

    ws.onclose = () => {
      console.log("[SuperDashboard] WebSocket closed");
    };

    return () => {
      ws.close();
    };
  }, []);

  const stats = liveStats || query.data;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-text-primary">
          Super admin dashboard
        </h1>
        <p className="text-sm text-text-muted mt-1">
          Matching engine and canonicalisation metrics
        </p>
      </header>

      {query.isLoading && !liveStats && (
        <Card>
          <div className="text-sm text-text-muted">Loading stats…</div>
        </Card>
      )}

      {query.isError && !liveStats && (
        <Card>
          <div className="text-sm text-danger-600">
            Could not load match stats:{" "}
            {query.error instanceof Error
              ? query.error.message
              : "unknown error"}
          </div>
        </Card>
      )}

      {stats && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Candidates found" value={stats.candidates_found} tone="brand" />
            <StatCard label="Auto-accepted" value={stats.auto_accepted} tone="success" />
            <StatCard label="Rule-rejected" value={stats.rule_rejected} tone="gray" />
            <StatCard label="Errors" value={stats.errors} tone={stats.errors > 0 ? "danger" : "gray"} />
          </div>

          <Card>
            <h2 className="text-sm font-semibold text-text-primary mb-4">
              LLM verification
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard label="LLM checked" value={stats.llm_checked} tone="gray" />
              <StatCard label="LLM accepted" value={stats.llm_accepted} tone="success" />
              <StatCard label="LLM rejected" value={stats.llm_rejected} tone="warning" />
            </div>
          </Card>

          <Card>
            <h2 className="text-sm font-semibold text-text-primary mb-4">
              Canonicalisation results
            </h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
              <Row label="Variant groups created" value={stats.variant_groups_created} />
              <Row label="Products grouped" value={stats.products_grouped} />
              <Row label="Base groups created" value={stats.base_groups_created} />
              <Row label="Base groups updated" value={stats.base_groups_updated} />
              <Row label="Pairs linked" value={stats.pairs_linked} />
              <Row label="Integrity errors" value={stats.integrity_errors} highlight={stats.integrity_errors > 0} />
            </dl>
          </Card>
        </>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  tone = "gray",
}: {
  label: string;
  value: number | undefined;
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
        <Badge tone={tone}>live</Badge>
      </div>
    </Card>
  );
}

function Row({
  label,
  value,
  highlight,
}: {
  label: string;
  value: number | undefined;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-center justify-between border-b border-border-subtle py-2">
      <dt className="text-text-secondary">{label}</dt>
      <dd
        className={
          highlight
            ? "font-semibold text-danger-600 tabular-nums"
            : "font-semibold text-text-primary tabular-nums"
        }
      >
        {value ?? 0}
      </dd>
    </div>
  );
}