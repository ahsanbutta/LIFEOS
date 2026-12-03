"use client";

import { useCallback, useEffect, useState } from "react";
import { Button, Card, PageHeader, EmptyState } from "@/components/ui";
import { Printer, CheckCircle2, ListPlus, Wallet, Target } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";

type ReportData = {
  type: string;
  period: { start: string; end: string };
  tasksCreated: number;
  tasksCompleted: number;
  tasksByStatus: { status: string; count: number }[];
  incomeTotal: number;
  expensesTotal: number;
  savings: number;
  expensesByCategory: { category: string; total: number }[];
  topCategories: { category: string; total: number }[];
  goals: { total: number; completed: number; avgProgress: number };
};

const PIE_COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#14b8a6"];
const fmt = (n: number) =>
  n.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 2 });

export default function ReportsPage() {
  const [type, setType] = useState<"weekly" | "monthly">("weekly");
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/reports?type=${type}`);
    const json = await res.json();
    if (json.ok) setData(json.data);
    setLoading(false);
  }, [type]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        subtitle="A computed summary of your tasks, money and goals — no manual entry."
        actions={
          <div className="flex gap-2">
            <Button variant={type === "weekly" ? "primary" : "outline"} onClick={() => setType("weekly")}>
              Weekly
            </Button>
            <Button variant={type === "monthly" ? "primary" : "outline"} onClick={() => setType("monthly")}>
              Monthly
            </Button>
            <Button variant="outline" onClick={() => window.print()}>
              <Printer className="mr-2 h-4 w-4" /> Print
            </Button>
          </div>
        }
      />

      {loading ? (
        <p className="text-sm text-gray-500">Computing report...</p>
      ) : !data ? (
        <EmptyState title="Report unavailable" description="Could not compute the report. Try again." />
      ) : (
        <>
          <p className="text-sm text-gray-500">
            {type === "weekly" ? "Last 7 days" : "This calendar month"} ·{" "}
            {new Date(data.period.start).toLocaleDateString()} – {new Date(data.period.end).toLocaleDateString()}
          </p>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="p-4">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Tasks completed
              </div>
              <p className="mt-1 text-2xl font-bold">{data.tasksCompleted}</p>
              <p className="text-xs text-gray-500">{data.tasksCreated} created in period</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <ListPlus className="h-4 w-4 text-blue-600" /> Income
              </div>
              <p className="mt-1 text-2xl font-bold text-emerald-600">{fmt(data.incomeTotal)}</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Wallet className="h-4 w-4 text-red-600" /> Expenses
              </div>
              <p className="mt-1 text-2xl font-bold text-red-600">{fmt(data.expensesTotal)}</p>
              <p className="text-xs text-gray-500">Savings: {fmt(data.savings)}</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Target className="h-4 w-4 text-violet-600" /> Goals
              </div>
              <p className="mt-1 text-2xl font-bold">
                {data.goals.completed}/{data.goals.total} done
              </p>
              <p className="text-xs text-gray-500">Average progress {data.goals.avgProgress}%</p>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="p-4">
              <h2 className="mb-3 font-semibold">Tasks by status</h2>
              {data.tasksByStatus.length === 0 ? (
                <EmptyState title="No tasks yet" description="Tasks will appear here once created." />
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.tasksByStatus}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="status" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#3b82f6" name="Tasks" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>
            <Card className="p-4">
              <h2 className="mb-3 font-semibold">Expenses by category</h2>
              {data.expensesByCategory.length === 0 ? (
                <EmptyState title="No expenses in this period" description="Expenses will appear here once recorded." />
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={data.expensesByCategory} dataKey="total" nameKey="category" outerRadius={90} label>
                        {data.expensesByCategory.map((_, i) => (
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
            <h2 className="mb-3 font-semibold">Top spending categories</h2>
            {data.topCategories.length === 0 ? (
              <p className="text-sm text-gray-500">No spending in this period.</p>
            ) : (
              <ul className="divide-y">
                {data.topCategories.map((c, i) => (
                  <li key={c.category} className="flex items-center justify-between py-2 text-sm">
                    <span>
                      <span className="mr-2 font-semibold text-gray-400">#{i + 1}</span>
                      {c.category}
                    </span>
                    <span className="font-semibold">{fmt(c.total)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="p-4 print:shadow-none">
            <h2 className="mb-2 font-semibold">Summary</h2>
            <p className="text-sm text-gray-600">
              In this {type === "weekly" ? "week" : "month"} you completed {data.tasksCompleted} task
              {data.tasksCompleted === 1 ? "" : "s"} and created {data.tasksCreated}. Income was{" "}
              {fmt(data.incomeTotal)}, expenses {fmt(data.expensesTotal)}, leaving savings of{" "}
              {fmt(data.savings)}. Your top spending category was{" "}
              {data.topCategories[0] ? `${data.topCategories[0].category} (${fmt(data.topCategories[0].total)})` : "none"}.
              Across {data.goals.total} goal{data.goals.total === 1 ? "" : "s"}, average progress is{" "}
              {data.goals.avgProgress}% with {data.goals.completed} completed.
            </p>
          </Card>
        </>
      )}
    </div>
  );
}
