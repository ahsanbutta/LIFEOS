"use client";

import { useCallback, useEffect, useState } from "react";
import { Button, Card, Input, Modal, Badge, PageHeader, EmptyState } from "@/components/ui";
import { Plus, Pencil, Trash2, Target } from "lucide-react";

type Milestone = { id: string; title: string; done: boolean };
type Goal = {
  id: string;
  title: string;
  description?: string | null;
  targetDate?: string | null;
  progress: number;
  status: string;
  milestones: Milestone[];
};

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Goal | null>(null);
  const [deleting, setDeleting] = useState<Goal | null>(null);
  const [error, setError] = useState("");
  const [newMilestone, setNewMilestone] = useState<Record<string, string>>({});

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("active");

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/goals");
    const json = await res.json();
    if (json.ok) setGoals(json.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openCreate() {
    setEditing(null);
    setTitle("");
    setDescription("");
    setTargetDate("");
    setProgress(0);
    setStatus("active");
    setError("");
    setModalOpen(true);
  }

  function openEdit(goal: Goal) {
    setEditing(goal);
    setTitle(goal.title);
    setDescription(goal.description ?? "");
    setTargetDate(goal.targetDate ? goal.targetDate.slice(0, 10) : "");
    setProgress(goal.progress);
    setStatus(goal.status);
    setError("");
    setModalOpen(true);
  }

  async function save() {
    const payload = {
      title: title.trim(),
      description: description.trim() || null,
      targetDate: targetDate || null,
      progress,
      status,
    };
    const url = editing ? `/api/goals/${editing.id}` : "/api/goals";
    const res = await fetch(url, {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!json.ok) {
      setError(json.error || "Could not save goal");
      return;
    }
    setModalOpen(false);
    load();
  }

  async function confirmDelete() {
    if (!deleting) return;
    const res = await fetch(`/api/goals/${deleting.id}`, { method: "DELETE" });
    const json = await res.json().catch(() => null);
    if (!json?.ok) {
      setError(json?.error || "Could not delete goal");
      setDeleting(null);
      return;
    }
    setDeleting(null);
    load();
  }

  async function toggleMilestone(goal: Goal, m: Milestone) {
    await fetch(`/api/goals/${goal.id}/milestones`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ milestoneId: m.id, done: !m.done }),
    });
    load();
  }

  async function addMilestone(goal: Goal) {
    const text = (newMilestone[goal.id] ?? "").trim();
    if (!text) return;
    await fetch(`/api/goals/${goal.id}/milestones`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: text }),
    });
    setNewMilestone((prev) => ({ ...prev, [goal.id]: "" }));
    load();
  }

  async function setGoalProgress(goal: Goal, value: number) {
    await fetch(`/api/goals/${goal.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ progress: value }),
    });
    load();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Goals"
        subtitle="Set goals, break them into milestones, and track progress."
        actions={
          <Button onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" /> New goal
          </Button>
        }
      />

      {loading ? (
        <p className="text-sm text-gray-500">Loading goals...</p>
      ) : goals.length === 0 ? (
        <EmptyState title="No goals yet" description="Create your first goal to start tracking progress." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {goals.map((goal) => {
            const overdue =
              goal.targetDate && goal.status !== "completed" && new Date(goal.targetDate) < new Date();
            return (
              <Card key={goal.id} className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-emerald-600" />
                    <h2 className="font-semibold">{goal.title}</h2>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" onClick={() => openEdit(goal)} aria-label="Edit goal">
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" onClick={() => setDeleting(goal)} aria-label="Delete goal">
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                </div>
                {goal.description && <p className="mt-2 text-sm text-gray-600">{goal.description}</p>}
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                  <Badge variant={goal.status === "completed" ? "success" : "default"}>{goal.status}</Badge>
                  {goal.targetDate && (
                    <span className={overdue ? "font-semibold text-red-600" : "text-gray-500"}>
                      Target {new Date(goal.targetDate).toLocaleDateString()}
                      {overdue ? " — past due" : ""}
                    </span>
                  )}
                </div>

                <div className="mt-4">
                  <div className="flex justify-between text-sm">
                    <span>Progress</span>
                    <span className="font-semibold">{goal.progress}%</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-gray-200">
                    <div className="h-full rounded-full bg-emerald-500" style={{ width: `${goal.progress}%` }} />
                  </div>
                  {(!goal.milestones || goal.milestones.length === 0) && (
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={goal.progress}
                      onChange={(e) => setGoalProgress(goal, Number(e.target.value))}
                      className="mt-2 w-full"
                      aria-label={`Progress for ${goal.title}`}
                    />
                  )}
                </div>

                <div className="mt-4">
                  <h3 className="text-sm font-medium">Milestones</h3>
                  {goal.milestones && goal.milestones.length > 0 ? (
                    <ul className="mt-2 space-y-2">
                      {goal.milestones.map((m) => (
                        <li key={m.id} className="flex items-center gap-2 text-sm">
                          <input
                            type="checkbox"
                            checked={m.done}
                            onChange={() => toggleMilestone(goal, m)}
                            className="h-4 w-4 accent-emerald-600"
                            aria-label={m.title}
                          />
                          <span className={m.done ? "text-gray-400 line-through" : ""}>{m.title}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 text-xs text-gray-500">
                      No milestones — use the slider above, or add milestones to auto-compute progress.
                    </p>
                  )}
                  <div className="mt-3 flex gap-2">
                    <Input
                      value={newMilestone[goal.id] ?? ""}
                      onChange={(e) => setNewMilestone((prev) => ({ ...prev, [goal.id]: e.target.value }))}
                      placeholder="Add a milestone..."
                      onKeyDown={(e) => { if (e.key === "Enter") addMilestone(goal); }}
                    />
                    <Button variant="outline" onClick={() => addMilestone(goal)}>Add</Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit goal" : "New goal"}>
        <div className="space-y-4">
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Goal title" />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description (optional)"
            rows={3}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-gray-500">Target date</label>
              <Input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-500">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              >
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs text-gray-500">Progress: {progress}%</label>
            <input
              type="range"
              min={0}
              max={100}
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              className="w-full"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={save} disabled={!title.trim()}>
              {editing ? "Save changes" : "Create goal"}
            </Button>
          </div>
        </div>
      </Modal>
      <Modal open={!!deleting} onClose={() => setDeleting(null)} title="Delete goal?">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            This will permanently delete “{deleting?.title}” and its milestones. This cannot be undone.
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
