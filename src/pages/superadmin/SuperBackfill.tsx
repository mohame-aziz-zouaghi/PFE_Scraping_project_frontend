// src/pages/superadmin/SuperBackfill.tsx
import { useState } from "react";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

type BackfillAction =
  | "canonical_products"
  | "base_groups"
  | "embeddings"
  | "full_rebuild";

interface ActionState {
  status: "idle" | "loading" | "success" | "error";
  message?: string;
}

export default function SuperBackfill() {
  const [states, setStates] = useState<Record<BackfillAction, ActionState>>({
    canonical_products: { status: "idle" },
    base_groups: { status: "idle" },
    embeddings: { status: "idle" },
    full_rebuild: { status: "idle" },
  });

  const triggerAction = async (action: BackfillAction) => {
    setStates((prev) => ({
      ...prev,
      [action]: { status: "loading" },
    }));

    try {
      const res = await fetch(`/api/v1/superadmin/backfill/${action}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("access_token")}`,
        },
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error?.message || "Request failed");
      }

      const data = await res.json();
      setStates((prev) => ({
        ...prev,
        [action]: {
          status: "success",
          message: data.message || "Task queued successfully",
        },
      }));
    } catch (err) {
      setStates((prev) => ({
        ...prev,
        [action]: {
          status: "error",
          message: err instanceof Error ? err.message : "Unknown error",
        },
      }));
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-text-primary">Backfill</h1>
        <p className="text-sm text-text-muted mt-1">
          Rebuild canonical products, base groups, and embeddings from raw listings
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ActionCard
          title="Canonical Products"
          description="Rebuild canonical_products from raw products using the three-layer matching engine."
          action="canonical_products"
          state={states.canonical_products}
          onTrigger={() => triggerAction("canonical_products")}
        />
        <ActionCard
          title="Base Groups"
          description="Rebuild base_groups by grouping canonical products into model families."
          action="base_groups"
          state={states.base_groups}
          onTrigger={() => triggerAction("base_groups")}
        />
        <ActionCard
          title="Embeddings"
          description="Regenerate 768-dimensional embeddings for products, canonicals, and help articles."
          action="embeddings"
          state={states.embeddings}
          onTrigger={() => triggerAction("embeddings")}
        />
        <ActionCard
          title="Full Rebuild"
          description="Destructive: wipe canonical tables and rebuild from scratch. Requires four confirmations."
          action="full_rebuild"
          state={states.full_rebuild}
          onTrigger={() => triggerAction("full_rebuild")}
          destructive
        />
      </div>

      <Card>
        <h2 className="text-sm font-semibold text-text-primary mb-2">
          CLI Alternative
        </h2>
        <p className="text-sm text-text-muted">
          If the web trigger is unavailable, run from the backend:
        </p>
        <pre className="bg-surface-overlay p-3 rounded mt-2 text-xs overflow-x-auto">
          python -m scripts.backfill_canonical_products --resume
        </pre>
      </Card>
    </div>
  );
}

function ActionCard({
  title,
  description,
  action,
  state,
  onTrigger,
  destructive,
}: {
  title: string;
  description: string;
  action: BackfillAction;
  state: ActionState;
  onTrigger: () => void;
  destructive?: boolean;
}) {
  return (
    <Card>
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-sm font-semibold text-text-primary">{title}</h2>
          <p className="text-xs text-text-muted mt-1">{description}</p>
        </div>
        {destructive && <Badge tone="danger">Destructive</Badge>}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div>
          {state.status === "idle" && <span className="text-xs text-text-muted">Ready</span>}
          {state.status === "loading" && <span className="text-xs text-brand-700">Running…</span>}
          {state.status === "success" && <span className="text-xs text-success-600">✓ {state.message}</span>}
          {state.status === "error" && <span className="text-xs text-danger-600">✗ {state.message}</span>}
        </div>
        <button
          type="button"
          onClick={onTrigger}
          disabled={state.status === "loading"}
          className={`btn-${destructive ? "danger" : "primary"}`}
        >
          {state.status === "loading" ? "Running…" : "Run"}
        </button>
      </div>
    </Card>
  );
}