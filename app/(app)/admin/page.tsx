"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";

interface Stats {
  totalUsers: number;
  proUsers: number;
  totalTasks: number;
  totalTransactions: number;
  signupsLast30Days: number;
  activeUsersToday: number;
}

interface AdminUser {
  id: string;
  email: string;
  name: string | null;
  role: string;
  plan: string;
  createdAt: string;
  _count: { tasks: number };
}

interface SupportRequest {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

async function fetchJson(url: string, init?: RequestInit) {
  const res = await fetch(url, init);
  return res.json();
}

export default function AdminPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [support, setSupport] = useState<SupportRequest[]>([]);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [maintenanceMode, setMaintenanceMode] = useState("");
  const [signupEnabled, setSignupEnabled] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [s, u, sup, set] = await Promise.all([
        fetchJson("/api/admin/stats"),
        fetchJson("/api/admin/users"),
        fetchJson("/api/support"),
        fetchJson("/api/admin/settings"),
      ]);
      if (s.ok) setStats(s.data);
      if (u.ok) setUsers(u.data);
      if (sup.ok) setSupport(sup.data);
      if (set.ok) {
        setSettings(set.data);
        setMaintenanceMode(set.data.maintenance_mode ?? "false");
        setSignupEnabled(set.data.signup_enabled ?? "true");
      }
      if (!s.ok || !u.ok) setError(s.error ?? u.error ?? "Admin data could not be loaded. Are you signed in as an admin?");
    } catch {
      setError("Could not load admin data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function changeUser(id: string, field: "role" | "plan", value: string) {
    const json = await fetchJson(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: value }),
    });
    if (json.ok) {
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...json.data } : u)));
      setMessage(`User updated.`);
    } else {
      setMessage(json.error ?? "Update failed.");
    }
  }

  async function deleteUser(id: string, email: string) {
    if (!confirm(`Delete user ${email}? This removes the user and their data. This cannot be undone.`)) return;
    const json = await fetchJson(`/api/admin/users/${id}`, { method: "DELETE" });
    if (json.ok) {
      setUsers((prev) => prev.filter((u) => u.id !== id));
      setMessage(`Deleted ${email}.`);
    } else {
      setMessage(json.error ?? "Delete failed.");
    }
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    const json = await fetchJson("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        settings: { maintenance_mode: maintenanceMode, signup_enabled: signupEnabled },
      }),
    });
    if (json.ok) {
      setSettings((prev) => ({ ...prev, ...json.data }));
      setMessage("Settings saved.");
    } else {
      setMessage(json.error ?? "Could not save settings.");
    }
  }

  if (loading) return <p className="p-6 text-sm text-gray-500">Loading admin dashboard…</p>;

  const cards: { label: string; value: number | undefined }[] = [
    { label: "Total users", value: stats?.totalUsers },
    { label: "Pro users", value: stats?.proUsers },
    { label: "Total tasks", value: stats?.totalTasks },
    { label: "Total transactions", value: stats?.totalTransactions },
    { label: "Signups (30 days)", value: stats?.signupsLast30Days },
    { label: "Active users today", value: stats?.activeUsersToday },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-6">
      <h1 className="text-2xl font-bold">Admin Dashboard</h1>
      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      {message && <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">{message}</p>}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl border bg-white p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{c.label}</p>
            <p className="mt-1 text-2xl font-bold">{c.value ?? "—"}</p>
          </div>
        ))}
      </div>

      <section className="rounded-xl border bg-white p-5">
        <h2 className="text-lg font-semibold">Users</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b text-gray-500">
                <th className="py-2 pr-4">Email</th>
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Role</th>
                <th className="py-2 pr-4">Plan</th>
                <th className="py-2 pr-4">Tasks</th>
                <th className="py-2 pr-4">Joined</th>
                <th className="py-2" />
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b last:border-0">
                  <td className="py-2 pr-4 font-medium">{u.email}</td>
                  <td className="py-2 pr-4">{u.name ?? "—"}</td>
                  <td className="py-2 pr-4">
                    <select
                      value={u.role}
                      onChange={(e) => changeUser(u.id, "role", e.target.value)}
                      className="rounded border px-2 py-1 text-sm"
                    >
                      <option value="user">user</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="py-2 pr-4">
                    <select
                      value={u.plan}
                      onChange={(e) => changeUser(u.id, "plan", e.target.value)}
                      className="rounded border px-2 py-1 text-sm"
                    >
                      <option value="free">free</option>
                      <option value="pro">pro</option>
                    </select>
                  </td>
                  <td className="py-2 pr-4">{u._count.tasks}</td>
                  <td className="py-2 pr-4 text-gray-500">
                    {new Date(u.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                  </td>
                  <td className="py-2">
                    <button
                      onClick={() => deleteUser(u.id, u.email)}
                      title={`Delete ${u.email}`}
                      className="rounded p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-4 text-center text-gray-500">
                    No users yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border bg-white p-5">
        <h2 className="text-lg font-semibold">Platform settings</h2>
        <form onSubmit={saveSettings} className="mt-4 flex flex-wrap items-end gap-4">
          <label className="text-sm">
            <span className="mb-1 block font-medium">Maintenance mode</span>
            <select
              value={maintenanceMode}
              onChange={(e) => setMaintenanceMode(e.target.value)}
              className="rounded border px-2 py-1.5"
            >
              <option value="false">Off</option>
              <option value="true">On</option>
            </select>
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium">Signups enabled</span>
            <select
              value={signupEnabled}
              onChange={(e) => setSignupEnabled(e.target.value)}
              className="rounded border px-2 py-1.5"
            >
              <option value="true">Yes</option>
              <option value="false">No</option>
            </select>
          </label>
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Save settings
          </button>
        </form>
        {Object.keys(settings).length > 0 && (
          <p className="mt-3 text-xs text-gray-500">
            Stored keys: {Object.keys(settings).join(", ")}
          </p>
        )}
      </section>

      <section className="rounded-xl border bg-white p-5">
        <h2 className="text-lg font-semibold">Support requests</h2>
        {support.length === 0 ? (
          <p className="mt-3 text-sm text-gray-500">No support requests yet.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {support.map((s) => (
              <li key={s.id} className="rounded-lg border p-3 text-sm">
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="font-medium">
                    {s.subject} — {s.name} ({s.email})
                  </span>
                  <span className="text-xs text-gray-500">
                    {s.status} · {new Date(s.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                </div>
                <p className="mt-1 whitespace-pre-line text-gray-700">{s.message}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
