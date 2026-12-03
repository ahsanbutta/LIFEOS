"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type ProfileUser = {
  id: string;
  email: string;
  name: string | null;
  role: string;
  plan: string;
  emailVerified: string | null;
  createdAt: string;
};

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<ProfileUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [name, setName] = useState("");
  const [nameMsg, setNameMsg] = useState("");
  const [nameError, setNameError] = useState("");
  const [savingName, setSavingName] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwError, setPwError] = useState("");
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((json) => {
        if (!json.ok) {
          setLoadError(json.error ?? "Could not load profile");
          return;
        }
        setUser(json.data.user);
        setName(json.data.user.name ?? "");
      })
      .catch(() => setLoadError("Could not load profile"))
      .finally(() => setLoading(false));
  }, []);

  async function saveName(e: React.FormEvent) {
    e.preventDefault();
    setNameMsg("");
    setNameError("");
    setSavingName(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const json = await res.json();
      if (!json.ok) {
        setNameError(json.error ?? "Could not update name");
        return;
      }
      setUser(json.data.user);
      setNameMsg("Name updated.");
    } catch {
      setNameError("Something went wrong. Please try again.");
    } finally {
      setSavingName(false);
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwMsg("");
    setPwError("");
    if (newPassword !== confirmPassword) {
      setPwError("New passwords do not match");
      return;
    }
    setSavingPw(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const json = await res.json();
      if (!json.ok) {
        setPwError(json.error ?? "Could not change password");
        return;
      }
      setPwMsg("Password changed.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setPwError("Something went wrong. Please try again.");
    } finally {
      setSavingPw(false);
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  if (loading) {
    return <div className="mx-auto max-w-2xl px-4 py-10"><p className="text-sm text-slate-500">Loading profile…</p></div>;
  }

  if (loadError || !user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{loadError || "Profile not found"}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900">Profile</h1>
      <p className="mt-1 text-sm text-slate-500">Manage your account details and password.</p>

      <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between"><dt className="text-slate-500">Email</dt><dd className="font-medium">{user.email}</dd></div>
          <div className="flex justify-between"><dt className="text-slate-500">Role</dt><dd className="font-medium capitalize">{user.role}</dd></div>
          <div className="flex justify-between"><dt className="text-slate-500">Plan</dt><dd className="font-medium capitalize">{user.plan}</dd></div>
          <div className="flex justify-between"><dt className="text-slate-500">Email verified</dt><dd className="font-medium">{user.emailVerified ? "Yes" : "No"}</dd></div>
          <div className="flex justify-between"><dt className="text-slate-500">Member since</dt><dd className="font-medium">{new Date(user.createdAt).toLocaleDateString()}</dd></div>
        </dl>
      </div>

      <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-lg font-semibold">Name</h2>
        <form onSubmit={saveName} className="mt-4 space-y-4">
          <input type="text" required value={name} onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand focus:outline-none" placeholder="Your name" />
          {nameError && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{nameError}</p>}
          {nameMsg && <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">{nameMsg}</p>}
          <button type="submit" disabled={savingName} className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-50">
            {savingName ? "Saving…" : "Save name"}
          </button>
        </form>
      </div>

      <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-lg font-semibold">Change password</h2>
        <form onSubmit={changePassword} className="mt-4 space-y-4">
          <div>
            <label htmlFor="currentPassword" className="block text-sm font-medium text-slate-700">Current password</label>
            <input id="currentPassword" type="password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand focus:outline-none" />
          </div>
          <div>
            <label htmlFor="newPassword" className="block text-sm font-medium text-slate-700">New password</label>
            <input id="newPassword" type="password" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand focus:outline-none" placeholder="At least 8 characters" />
          </div>
          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-700">Confirm new password</label>
            <input id="confirmPassword" type="password" required minLength={8} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand focus:outline-none" />
          </div>
          {pwError && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{pwError}</p>}
          {pwMsg && <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">{pwMsg}</p>}
          <button type="submit" disabled={savingPw} className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-50">
            {savingPw ? "Changing…" : "Change password"}
          </button>
        </form>
      </div>

      <button onClick={logout} className="mt-6 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
        Log out
      </button>
    </div>
  );
}
