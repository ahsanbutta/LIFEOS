"use client";

import { useCallback, useEffect, useState } from "react";
import { Button, Card, Input, Modal, Badge, PageHeader, EmptyState } from "@/components/ui";
import { Plus, Pencil, Trash2, Search } from "lucide-react";

type Task = {
  id: string;
  title: string;
  description?: string | null;
  dueDate?: string | null;
  priority: "low" | "medium" | "high";
  status: "todo" | "in_progress" | "done";
  category?: string | null;
  createdAt: string;
};

const STATUS_FILTERS = [
  { value: "", label: "All" },
  { value: "todo", label: "To do" },
  { value: "in_progress", label: "In progress" },
  { value: "done", label: "Done" },
] as const;

const PRIORITY_BADGE: Record<string, "danger" | "warning" | "success"> = {
  high: "danger",
  medium: "warning",
  low: "success",
};

const STATUS_LABEL: Record<string, string> = {
  todo: "To do",
  in_progress: "In progress",
  done: "Done",
};

function isOverdue(t: Task) {
  if (!t.dueDate || t.status === "done") return false;
  const due = new Date(t.dueDate);
  due.setHours(23, 59, 59, 999);
  return due.getTime() < Date.now();
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState<Task | null>(null);
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  const [status, setStatus] = useState<"todo" | "in_progress" | "done">("todo");
  const [category, setCategory] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter) params.set("status", statusFilter);
    if (priorityFilter) params.set("priority", priorityFilter);
    if (search.trim()) params.set("q", search.trim());
    const res = await fetch(`/api/tasks?${params.toString()}`);
    const json = await res.json();
    if (json.ok) setTasks(json.data);
    setLoading(false);
  }, [statusFilter, priorityFilter, search]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  function openCreate() {
    setEditing(null);
    setTitle("");
    setDescription("");
    setDueDate("");
    setPriority("medium");
    setStatus("todo");
    setCategory("");
    setError("");
    setModalOpen(true);
  }

  function openEdit(task: Task) {
    setEditing(task);
    setTitle(task.title);
    setDescription(task.description ?? "");
    setDueDate(task.dueDate ? task.dueDate.slice(0, 10) : "");
    setPriority(task.priority);
    setStatus(task.status);
    setCategory(task.category ?? "");
    setError("");
    setModalOpen(true);
  }

  async function save() {
    const payload = {
      title: title.trim(),
      description: description.trim() || null,
      dueDate: dueDate || null,
      priority,
      status,
      category: category.trim() || null,
    };
    const url = editing ? `/api/tasks/${editing.id}` : "/api/tasks";
    const res = await fetch(url, {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!json.ok) {
      setError(json.error || "Could not save task");
      return;
    }
    setModalOpen(false);
    load();
  }

  async function toggleDone(task: Task) {
    await fetch(`/api/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: task.status === "done" ? "todo" : "done" }),
    });
    load();
  }

  async function confirmDelete() {
    if (!deleting) return;
    const res = await fetch(`/api/tasks/${deleting.id}`, { method: "DELETE" });
    const json = await res.json().catch(() => null);
    if (!json?.ok) {
      setError(json?.error || "Could not delete task");
      setDeleting(null);
      return;
    }
    setDeleting(null);
    load();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tasks"
        subtitle="Plan, track and complete your work."
        actions={
          <Button onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" /> New task
          </Button>
        }
      />

      <Card className="flex flex-wrap items-center gap-3 p-4">
        <div className="flex gap-2">
          {STATUS_FILTERS.map((f) => (
            <Button
              key={f.value}
              variant={statusFilter === f.value ? "primary" : "outline"}
              onClick={() => setStatusFilter(f.value)}
            >
              {f.label}
            </Button>
          ))}
        </div>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          aria-label="Filter by priority"
        >
          <option value="">All priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <div className="relative ml-auto w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="pl-9"
          />
        </div>
      </Card>

      {loading ? (
        <p className="text-sm text-gray-500">Loading tasks...</p>
      ) : tasks.length === 0 ? (
        <EmptyState
          title="No tasks yet"
          description="Create your first task to get started."
        />
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <Card key={task.id} className="flex items-start gap-3 p-4">
              <input
                type="checkbox"
                checked={task.status === "done"}
                onChange={() => toggleDone(task)}
                className="mt-1 h-5 w-5 accent-emerald-600"
                aria-label={`Mark ${task.title} as ${task.status === "done" ? "not done" : "done"}`}
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`font-medium ${task.status === "done" ? "text-gray-400 line-through" : ""}`}
                  >
                    {task.title}
                  </span>
                  <Badge variant={PRIORITY_BADGE[task.priority]}>{task.priority}</Badge>
                  <Badge>{STATUS_LABEL[task.status]}</Badge>
                  {task.category && <Badge>{task.category}</Badge>}
                </div>
                {task.description && (
                  <p className="mt-1 text-sm text-gray-600">{task.description}</p>
                )}
                {task.dueDate && (
                  <p className={`mt-1 text-xs ${isOverdue(task) ? "font-semibold text-red-600" : "text-gray-500"}`}>
                    Due {new Date(task.dueDate).toLocaleDateString()}
                    {isOverdue(task) ? " — overdue" : ""}
                  </p>
                )}
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" onClick={() => openEdit(task)} aria-label="Edit task">
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" onClick={() => setDeleting(task)} aria-label="Delete task">
                  <Trash2 className="h-4 w-4 text-red-600" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit task" : "New task"}>
        <div className="space-y-4">
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description (optional)"
            rows={3}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-gray-500">Due date</label>
              <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-500">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as typeof priority)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-500">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as typeof status)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              >
                <option value="todo">To do</option>
                <option value="in_progress">In progress</option>
                <option value="done">Done</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-500">Category</label>
              <Input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. Work" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={save} disabled={!title.trim()}>
              {editing ? "Save changes" : "Create task"}
            </Button>
          </div>
        </div>
      </Modal>
      <Modal open={!!deleting} onClose={() => setDeleting(null)} title="Delete task?">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            This will permanently delete “{deleting?.title}”. This cannot be undone.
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
