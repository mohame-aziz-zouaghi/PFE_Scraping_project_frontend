// src/pages/admin/AdminProducts.tsx
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { listProducts } from "@/api/products";
import Card from "@/components/ui/Card";
import { formatPrice, formatRelative } from "@/lib/format";
import SiteBadge from "@/components/product/SiteBadge";
import ErrorState from "@/components/ui/ErrorState";

const SITES = ["megapc", "tunisianet", "sbs", "mytek", "spacenet", "skymil"];

export default function AdminProducts() {
  const [page, setPage] = useState(1);
  const [site, setSite] = useState<string>("");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Debounce logic: wait 2 seconds after the user stops typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1); // Reset to page 1 when the search changes
    }, 2000);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const query = useQuery({
    queryKey: ["admin", "products", page, site, debouncedSearch],
    queryFn: () =>
      listProducts({
        page,
        page_size: 50,
        ...(site ? { site } : {}),
        ...(debouncedSearch ? { q: debouncedSearch } : {}),
      }),
  });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-text-primary">Products</h1>
        <p className="text-sm text-text-muted mt-1">
          Raw listings as scraped from each site
        </p>
      </header>

      <Card>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search products by name…"
            className="input flex-1"
          />
          <select
            value={site}
            onChange={(e) => {
              setSite(e.target.value);
              setPage(1);
            }}
            className="input sm:w-48"
          >
            <option value="">All sites</option>
            {SITES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </Card>

      <Card padded={false}>
        {query.isLoading && (
          <div className="p-6 text-sm text-text-muted">Loading…</div>
        )}
        {query.isError && (
          <ErrorState
            message={query.error instanceof Error ? query.error.message : "Failed to load"}
            onRetry={() => query.refetch()}
          />
        )}
        {query.data && (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-surface">
                  <tr>
                    <th className="px-4 py-2 text-left font-medium text-text-secondary">Name</th>
                    <th className="px-4 py-2 text-left font-medium text-text-secondary">Site</th>
                    <th className="px-4 py-2 text-right font-medium text-text-secondary">Price</th>
                    <th className="px-4 py-2 text-left font-medium text-text-secondary">Checked</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {query.data.items.map((p) => (
                    <tr key={p.id} className="hover:bg-surface">
                      <td className="px-4 py-2 max-w-md">
                        <Link to={`/products/${p.id}`} className="truncate block text-text-primary hover:text-brand-700">
                          {p.name}
                        </Link>
                      </td>
                      <td className="px-4 py-2">
                        <SiteBadge site={p.site} />
                      </td>
                      <td className="px-4 py-2 text-right tabular-nums">
                        {formatPrice(p.price)}
                      </td>
                      <td className="px-4 py-2 text-text-muted">
                        {formatRelative(p.last_checked)}
                      </td>
                    </tr>
                  ))}
                  {query.data.items.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-sm text-text-muted">
                        No products match your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between px-4 py-3 border-t border-border-subtle text-sm">
              <span className="text-text-muted">
                Page {query.data.page} · {query.data.total} total
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="btn-secondary"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={query.data.items.length < 50}
                  onClick={() => setPage((p) => p + 1)}
                  className="btn-secondary"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}