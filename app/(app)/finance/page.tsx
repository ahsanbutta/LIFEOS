"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Card, Input, Modal, Badge, PageHeader, EmptyState } from "@/components/ui";
import { Plus, Trash2, TrendingUp, TrendingDown, Wallet } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";

type Transaction = {
  id: string;
  type: "income" | "expense";
  amount: number | string;
  category: string;
  note?: string | null;
  date: string;
};

type Budget = { id: string; category: string; monthlyLimit: number | string; month: string };

const PIE_COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#14b8a6", "#f97316"];

function num(v: number | string) {
  return typeof v === "number" ? v : Number(v) || 0;
}

function monthKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(key: string) {
  const [y, m] = key.split("-");
  return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString(undefined, { month: "short", year: "numeric" });
}

const fmt = (n: number) =>
  n.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 2 });

export default function FinancePage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [deleting, setDeleting] = useState<{ kind: "transaction" | "budget"; id: string; label: string } | null>(null);
  const [error, setError] = useState("");

  const [txType, setTxType] = useState<"income" | "expense">("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const [budgetCategory, setBudgetCategory] = useState("");
  const [budgetLimit, setBudgetLimit] = useState("");
  const [budgetMonth, setBudgetMonth] = useState(monthKey(new Date()));

  const currentMonth = monthKey(new Date());

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (typeFilter) params.set("type", typeFilter);
    if (categoryFilter) params.set("category", categoryFilter);
    const [txRes, bRes] = await Promise.all([
      fetch(`/api/finance?${params.toString()}`),
      fetch(`/api/budgets?month=${currentMonth}`),
    ]);
    const txJson = await txRes.json();
    const bJson = await bRes.json();
    if (txJson.ok) setTransactions(txJson.data);
    if (bJson.ok) setBudgets(bJson.data);
    setLoading(false);
  }, [typeFilter, categoryFilter, currentMonth]);

  useEffect(() => {
    load();
  }, [load]);

  const monthTx = useMemo(
    () => transactions.filter((t) => t.date.slice(0, 7) === currentMonth),
    [transactions, currentMonth]
  );
  const income = useMemo(
    () => monthTx.filter((t) => t.type === "income").reduce((s, t) => s + num(t.amount), 0),
    [monthTx]
  );
  const expenses = useMemo(
    () => monthTx.filter((t) => t.type === "expense").reduce((s, t) => s + num(t.amount), 0),
    [monthTx]
  );

  const last6Months = useMemo(() => {
    const keys: string[] = [];
    const d = new Date();
    for (let i = 5; i >= 0; i--) {
      const dt = new Date(d.getFullYear(), d.getMonth() - i, 1);
      keys.push(monthKey(dt));
    }
    return keys.map((key) => {
      const inMonth = transactions.filter((t) => t.date.slice(0, 7) === key);
      return {
        month: monthLabel(key),
        income: inMonth.filter((t) => t.type === "income").reduce((s, t) => s + num(t.amount), 0),
        expenses: inMonth.filter((t) => t.type === "expense").reduce((s, t) => s + num(t.amount), 0),
      };
    });
  }, [transactions]);

  const pieData = useMemo(() => {
    const byCat: Record<string, number> = {};
    monthTx.filter((t) => t.type === "expense").forEach((t) => {
      byCat[t.category] = (byCat[t.category] ?? 0) + num(t.amount);
    });
    return Object.entries(byCat).map(([name, value]) => ({ name, value }));
  }, [monthTx]);

  const spentByCategory = useMemo(() => {
    const byCat: Record<string, number> = {};
    monthTx.filter((t) => t.type === "expense").forEach((t) => {
      byCat[t.category] = (byCat[t.category] ?? 0) + num(t.amount);
    });
    return byCat;
  }, [monthTx]);

  const categories = useMemo(
    () => Array.from(new Set(transactions.map((t) => t.category))).sort(),
    [transactions]
  );

  async function saveTransaction() {
    const res = await fetch("/api/finance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: txType,
        amount: Number(amount),
        category: category.trim(),
        note: note.trim() || null,
        date,
      }),
    });
    const json = await res.json();
    if (!json.ok) {
      setError(json.error || "Could not save transaction");
      return;
    }
    setModalOpen(false);
    setAmount("");
    setCategory("");
    setNote("");
    load();
  }

  async function saveBudget() {
    const res = await fetch("/api/budgets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category: budgetCategory.trim(),
        monthlyLimit: Number(budgetLimit),
        month: budgetMonth,
      }),
    });
    const json = await res.json();
    if (!json.ok) {
      setError(json.error || "Could not save budget");
      return;
    }
    setBudgetModalOpen(false);
    setBudgetCategory("");
    setBudgetLimit("");
    load();
  }

  async function confirmDelete() {
    if (!deleting) return;
    const url = deleting.kind === "transaction" ? `/api/finance/${deleting.id}` : `/api/budgets/${deleting.id}`;
    const res = await fetch(url, { method: "DELETE" });
    const json = await res.json().catch(() => null);
    if (!json?.ok) {
      setError(json?.error || "Could not delete");
      setDeleting(null);
      return;
    }
    setDeleting(null);
    load();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Finance"
        subtitle={`Your money for ${monthLabel(currentMonth)}.`}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => { setError(""); setBudgetModalOpen(true); }}>
              New budget
            </Button>
            <Button onClick={() => { setError(""); setModalOpen(true); }}>
              <Plus className="mr-2 h-4 w-4" /> Add transaction
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <TrendingUp className="h-4 w-4 text-emerald-600" /> Income this month
          </div>
          <p className="mt-1 text-2xl font-bold text-emerald-600">{fmt(income)}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <TrendingDown className="h-4 w-4 text-red-600" /> Expenses this month
          </div>
          <p className="mt-1 text-2xl font-bold text-red-600">{fmt(expenses)}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Wallet className="h-4 w-4 text-blue-600" /> Savings this month
          </div>
          <p className={`mt-1 text-2xl font-bold ${income - expenses >= 0 ? "text-blue-600" : "text-red-600"}`}>
            {fmt(income - expenses)}
          </p>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-4">
          <h2 className="mb-3 font-semibold">Income vs expenses — last 6 months</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={last6Months}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(v) => fmt(Number(v))} />
                <Legend />
                <Bar dataKey="income" fill="#10b981" name="Income" />
                <Bar dataKey="expenses" fill="#ef4444" name="Expenses" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-4">
          <h2 className="mb-3 font-semibold">Expenses by category — this month</h2>
          {pieData.length === 0 ? (
            <EmptyState title="No expenses this month" description="Add an expense to see the breakdown." />
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={90} label>
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => fmt(Number(v))} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      <Card className="p-4">
        <h2 className="mb-3 font-semibold">Budgets — {monthLabel(currentMonth)}</h2>
        {budgets.length === 0 ? (
          <EmptyState title="No budgets set" description="Set a monthly limit per category to track spending." />
        ) : (
          <div className="space-y-4">
            {budgets.map((b) => {
              const spent = spentByCategory[b.category] ?? 0;
              const limit = num(b.monthlyLimit);
              const pct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
              const over = spent > limit;
              return (
                <div key={b.id}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{b.category}</span>
                    <span className={over ? "font-semibold text-red-600" : "text-gray-600"}>
                      {fmt(spent)} of {fmt(limit)} ({pct}%)
                    </span>
                    <Button variant="ghost" onClick={() => setDeleting({ kind: "budget", id: b.id, label: `${b.category} budget` })} aria-label={`Delete ${b.category} budget`}>
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-gray-200">
                    <div
                      className={`h-full rounded-full ${over ? "bg-red-500" : pct > 80 ? "bg-amber-500" : "bg-emerald-500"}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Card className="p-4">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <h2 className="font-semibold">Transactions</h2>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            aria-label="Filter by type"
          >
            <option value="">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        {loading ? (
          <p className="text-sm text-gray-500">Loading transactions...</p>
        ) : transactions.length === 0 ? (
          <EmptyState title="No transactions" description="Add income or an expense to start tracking." />
        ) : (
          <ul className="divide-y">
            {transactions.map((t) => (
              <li key={t.id} className="flex items-center gap-3 py-3">
                <Badge variant={t.type === "income" ? "success" : "danger"}>
                  {t.type}
                </Badge>
                <div className="min-w-0 flex-1">
                  <span className="font-medium">{t.category}</span>
                  {t.note && <span className="ml-2 text-sm text-gray-500">{t.note}</span>}
                  <p className="text-xs text-gray-500">{new Date(t.date).toLocaleDateString()}</p>
                </div>
                <span className={`font-semibold ${t.type === "income" ? "text-emerald-600" : "text-red-600"}`}>
                  {t.type === "income" ? "+" : "-"}{fmt(num(t.amount))}
                </span>
                <Button variant="ghost" onClick={() => setDeleting({ kind: "transaction", id: t.id, label: "this transaction" })} aria-label="Delete transaction">
                  <Trash2 className="h-4 w-4 text-red-600" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add transaction">
        <div className="space-y-4">
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex gap-2">
            <Button variant={txType === "expense" ? "primary" : "outline"} onClick={() => setTxType("expense")}>Expense</Button>
            <Button variant={txType === "income" ? "primary" : "outline"} onClick={() => setTxType("income")}>Income</Button>
          </div>
          <Input type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount" />
          <Input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category (e.g. Groceries)" list="finance-categories" />
          <datalist id="finance-categories">
            {categories.map((c) => <option key={c} value={c} />)}
          </datalist>
          <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note (optional)" />
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={saveTransaction} disabled={!amount || Number(amount) <= 0 || !category.trim()}>
              Add
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={budgetModalOpen} onClose={() => setBudgetModalOpen(false)} title="New budget">
        <div className="space-y-4">
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Input value={budgetCategory} onChange={(e) => setBudgetCategory(e.target.value)} placeholder="Category (e.g. Groceries)" />
          <Input type="number" min="0" step="0.01" value={budgetLimit} onChange={(e) => setBudgetLimit(e.target.value)} placeholder="Monthly limit" />
          <Input type="month" value={budgetMonth} onChange={(e) => setBudgetMonth(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setBudgetModalOpen(false)}>Cancel</Button>
            <Button onClick={saveBudget} disabled={!budgetCategory.trim() || !budgetLimit || Number(budgetLimit) <= 0}>
              Save budget
            </Button>
          </div>
        </div>
      </Modal>
      <Modal open={!!deleting} onClose={() => setDeleting(null)} title="Delete?">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            This will permanently delete {deleting?.label}. This cannot be undone.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button>
            <Button variant="danger" onClick={confirmDelete}>Delete</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
