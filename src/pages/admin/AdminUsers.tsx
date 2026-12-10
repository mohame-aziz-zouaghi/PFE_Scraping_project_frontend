// src/pages/admin/AdminUsers.tsx
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { listAdminUsers, banUser, unbanUser } from "@/api/admin";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

const ROLES = ["user", "moderator", "admin", "superadmin"];

export default function AdminUsers() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const qc = useQueryClient();

  const query = useQuery({
    queryKey: ["admin", "users", page, search, role],
    queryFn: () =>
      listAdminUsers({
        page,
        page_size: 50,
        ...(search ? { search } : {}),
        ...(role ? { role } : {}),
      }),
  });

  const banMut = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      banUser(id, { reason }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "users"] }),
  });
  const unbanMut = useMutation({
    mutationFn: unbanUser,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "users"] }),
  });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-text-primary">Users</h1>
        <p className="text-sm text-text-muted mt-1">
          Registered users and their roles
        </p>
      </header>

      <Card>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by email or username…"
            className="input flex-1"
          />
          <select
            value={role}
            onChange={(e) => { setRole(e.target.value); setPage(1); }}
            className="input sm:w-48"
          >
            <option value="">All roles</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>
      </Card>

      <Card padded={false}>
        {query.isLoading && <div className="p-6 text-sm text-text-muted">Loading…</div>}
        {query.data && (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-surface">
                  <tr>
                    <th className="px-4 py-2 text-left font-medium text-text-secondary">User</th>
                    <th className="px-4 py-2 text-left font-medium text-text-secondary">Role</th>
                    <th className="px-4 py-2 text-left font-medium text-text-secondary">Tier</th>
                    <th className="px-4 py-2 text-left font-medium text-text-secondary">Status</th>
                    <th className="px-4 py-2 text-right font-medium text-text-secondary">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {query.data.items.map((u) => (
                    <tr key={u.id} className="hover:bg-surface">
                      <td className="px-4 py-2">
                        <div className="font-medium text-text-primary truncate max-w-xs">
                          {u.username}
                        </div>
                        <div className="text-xs text-text-muted truncate max-w-xs">{u.email}</div>
                      </td>
                      <td className="px-4 py-2">
                        <Badge tone={u.role === "superadmin" ? "danger" : u.role === "admin" ? "warning" : "gray"}>
                          {u.role}
                        </Badge>
                      </td>
                      <td className="px-4 py-2 capitalize">{u.tier}</td>
                      <td className="px-4 py-2">
                        {u.is_banned ? (
                          <Badge tone="danger">Banned</Badge>
                        ) : u.is_active ? (
                          <Badge tone="success">Active</Badge>
                        ) : (
                          <Badge tone="gray">Inactive</Badge>
                        )}
                      </td>
                      <td className="px-4 py-2 text-right">
                        {u.is_banned ? (
                          <button
                            type="button"
                            onClick={() => unbanMut.mutate(u.id)}
                            className="text-xs text-brand-700 hover:underline"
                          >
                            Unban
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              const reason = window.prompt("Ban reason (spam / abuse / fraud / tos_violation / manual / security):");
                              if (reason) banMut.mutate({ id: u.id, reason });
                            }}
                            className="text-xs text-danger-600 hover:underline"
                          >
                            Ban
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {query.data.items.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-sm text-text-muted">
                        No users match your filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between px-4 py-3 border-t border-border-subtle text-sm">
              <span className="text-text-muted">
                Page {query.data.page} · {query.data.total} users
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