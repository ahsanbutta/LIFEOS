"use client";

import { useEffect, useState } from "react";
import { Check, Crown, Zap } from "lucide-react";

interface BillingData {
  plan: "free" | "pro";
  planName: string;
  limits: { aiMessagesPerDay: number | null; aiMessagesUnlimited: boolean; storageMB: number };
  usage: { aiMessagesToday: number; storageUsedMB: number };
  plans: Record<
    string,
    { name: string; price: number; aiMessagesPerDay: number; storageMB: number; features: string[] }
  >;
  stripeConfigured: boolean;
}

function Meter({ label, used, total, unlimited }: { label: string; used: number; total: number | null; unlimited?: boolean }) {
  const pct = unlimited || total === null ? 0 : Math.min(100, Math.round((used / total) * 100));
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className="text-gray-500">
          {used} / {unlimited || total === null ? "unlimited" : total}
        </span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-gray-200">
        <div
          className={`h-full rounded-full ${unlimited ? "bg-green-500" : pct > 80 ? "bg-red-500" : "bg-indigo-600"}`}
          style={{ width: unlimited ? "100%" : `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function BillingPage() {
  const [data, setData] = useState<BillingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/billing");
      const json = await res.json();
      if (json.ok) setData(json.data);
      else setMessage(json.error ?? "Could not load billing info.");
    } catch {
      setMessage("Could not load billing info.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function upgrade() {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: "pro" }),
      });
      const json = await res.json();
      setMessage(json.error ?? json.data?.message ?? "Checkout did not return a session.");
    } catch {
      setMessage("Checkout request failed.");
    } finally {
      setBusy(false);
    }
  }

  async function downgrade() {
    if (!confirm("Downgrade to the Free plan? You will lose unlimited AI messages and extra storage.")) return;
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/billing", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: "free" }),
      });
      const json = await res.json();
      if (json.ok) {
        setMessage("You are now on the Free plan.");
        await load();
      } else {
        setMessage(json.error ?? "Downgrade failed.");
      }
    } catch {
      setMessage("Downgrade request failed.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <p className="p-6 text-sm text-gray-500">Loading billing…</p>;
  if (!data) return <p className="p-6 text-sm text-red-600">{message ?? "Could not load billing info."}</p>;

  const free = data.plans.free;
  const pro = data.plans.pro;
  const isPro = data.plan === "pro";

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <h1 className="text-2xl font-bold">Billing &amp; Plan</h1>

      {message && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{message}</p>
      )}

      <div className="rounded-xl border bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 text-lg font-semibold">
              {isPro && <Crown className="h-5 w-5 text-amber-500" />}
              Current plan: {data.planName}
            </p>
            <p className="text-sm text-gray-500">
              {isPro ? `$${pro.price}/month` : "Free forever — upgrade anytime."}
            </p>
          </div>
          {isPro ? (
            <button
              onClick={downgrade}
              disabled={busy}
              className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
            >
              Downgrade to Free
            </button>
          ) : (
            <button
              onClick={upgrade}
              disabled={busy}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Zap className="h-4 w-4" /> Upgrade to Pro — ${pro.price}/month
            </button>
          )}
        </div>
        <div className="mt-5 space-y-4">
          <Meter
            label="AI messages today"
            used={data.usage.aiMessagesToday}
            total={data.limits.aiMessagesPerDay}
            unlimited={data.limits.aiMessagesUnlimited}
          />
          <Meter
            label="Document storage (MB)"
            used={data.usage.storageUsedMB}
            total={data.limits.storageMB}
          />
        </div>
        {!data.stripeConfigured && (
          <p className="mt-4 text-xs text-gray-500">
            Payments are not configured yet — checkout will report that Stripe is not set up until
            the keys are added. No payment is ever faked.
          </p>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {[
          { key: "free", plan: free, current: !isPro },
          { key: "pro", plan: pro, current: isPro },
        ].map(({ plan, current }) => (
          <div
            key={plan.name}
            className={`rounded-xl border bg-white p-5 ${current ? "ring-2 ring-indigo-500" : ""}`}
          >
            <p className="text-lg font-semibold">
              {plan.name} {current && <span className="text-xs font-medium text-indigo-600">— Current</span>}
            </p>
            <p className="mt-1 text-2xl font-bold">
              ${plan.price}
              <span className="text-sm font-normal text-gray-500">/month</span>
            </p>
            <ul className="mt-4 space-y-2">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-gray-700">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-600" /> {f}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
