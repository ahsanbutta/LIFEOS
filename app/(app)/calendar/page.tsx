"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Card, Input, Modal, Badge, PageHeader, EmptyState } from "@/components/ui";
import { Plus, ChevronLeft, ChevronRight, Trash2, Clock } from "lucide-react";

type CalEvent = {
  id: string;
  title: string;
  start: string;
  end?: string | null;
  description?: string | null;
  type: string;
};

function monthKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function dayKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function buildGrid(year: number, month: number) {
  const first = new Date(year, month, 1);
  const startDay = first.getDay(); // 0 = Sunday
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = [];
  for (let i = 0; i < startDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export default function CalendarPage() {
  const today = new Date();
  const [cursor, setCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [events, setEvents] = useState<CalEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState<Date>(today);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleting, setDeleting] = useState<CalEvent | null>(null);
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("event");

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/events?month=${monthKey(cursor)}`);
    const json = await res.json();
    if (json.ok) setEvents(json.data);
    setLoading(false);
  }, [cursor]);

  useEffect(() => {
    load();
  }, [load]);

  const eventsByDay = useMemo(() => {
    const map: Record<string, CalEvent[]> = {};
    events.forEach((e) => {
      const key = e.start.slice(0, 10);
      (map[key] ??= []).push(e);
    });
    return map;
  }, [events]);

  const upcoming = useMemo(() => {
    const now = new Date();
    return [...events]
      .filter((e) => new Date(e.start) >= new Date(now.toISOString().slice(0, 10)))
      .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
      .slice(0, 8);
  }, [events]);

  const selectedKey = dayKey(selectedDay);
  const selectedEvents = eventsByDay[selectedKey] ?? [];
  const cells = buildGrid(cursor.getFullYear(), cursor.getMonth());

  function shiftMonth(delta: number) {
    setCursor((c) => new Date(c.getFullYear(), c.getMonth() + delta, 1));
  }

  function openAdd(day?: Date) {
    const d = day ?? selectedDay;
    setSelectedDay(d);
    const iso = dayKey(d);
    setTitle("");
    setStart(`${iso}T09:00`);
    setEnd("");
    setDescription("");
    setType("event");
    setError("");
    setModalOpen(true);
  }

  async function save() {
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        start,
        end: end || null,
        description: description.trim() || null,
        type,
      }),
    });
    const json = await res.json();
    if (!json.ok) {
      setError(json.error || "Could not save event");
      return;
    }
    setModalOpen(false);
    load();
  }

  async function confirmDelete() {
    if (!deleting) return;
    const res = await fetch(`/api/events/${deleting.id}`, { method: "DELETE" });
    const json = await res.json().catch(() => null);
    if (!json?.ok) {
      setError(json?.error || "Could not delete event");
      setDeleting(null);
      return;
    }
    setDeleting(null);
    load();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Calendar"
        subtitle="Your events, month by month."
        actions={
          <Button onClick={() => openAdd()}>
            <Plus className="mr-2 h-4 w-4" /> New event
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-4 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              {cursor.toLocaleDateString(undefined, { month: "long", year: "numeric" })}
            </h2>
            <div className="flex gap-1">
              <Button variant="outline" onClick={() => setCursor(new Date(today.getFullYear(), today.getMonth(), 1))}>
                Today
              </Button>
              <Button variant="outline" onClick={() => shiftMonth(-1)} aria-label="Previous month">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" onClick={() => shiftMonth(1)} aria-label="Next month">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
          {loading ? (
            <p className="text-sm text-gray-500">Loading events...</p>
          ) : (
            <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-gray-500">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d} className="py-1">{d}</div>
              ))}
              {cells.map((date, i) => {
                if (!date) return <div key={`empty-${i}`} className="min-h-16 rounded-md bg-gray-50" />;
                const key = dayKey(date);
                const dayEvents = eventsByDay[key] ?? [];
                const isToday = key === dayKey(today);
                const isSelected = key === selectedKey;
                return (
                  <button
                    key={key}
                    onClick={() => setSelectedDay(date)}
                    onDoubleClick={() => openAdd(date)}
                    className={`min-h-16 rounded-md border p-1 text-left align-top ${
                      isSelected ? "border-emerald-500 ring-1 ring-emerald-500" : "border-gray-200"
                    } ${isToday ? "bg-emerald-50" : "bg-white"} hover:bg-gray-50`}
                  >
                    <span className={`text-xs font-semibold ${isToday ? "text-emerald-700" : ""}`}>
                      {date.getDate()}
                    </span>
                    <div className="mt-1 space-y-0.5">
                      {dayEvents.slice(0, 2).map((e) => (
                        <div key={e.id} className="truncate rounded bg-blue-100 px-1 py-0.5 text-[10px] text-blue-800">
                          {e.title}
                        </div>
                      ))}
                      {dayEvents.length > 2 && (
                        <div className="text-[10px] text-gray-500">+{dayEvents.length - 2} more</div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </Card>

        <div className="space-y-4">
          <Card className="p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">
                {selectedDay.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
              </h2>
              <Button variant="outline" onClick={() => openAdd(selectedDay)}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {selectedEvents.length === 0 ? (
              <EmptyState title="No events this day" description="Double-click a day or tap + to add one." />
            ) : (
              <ul className="space-y-3">
                {selectedEvents.map((e) => (
                  <li key={e.id} className="flex items-start gap-2 rounded-md border border-gray-200 p-3">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{e.title}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(e.start).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
                        {e.end ? ` – ${new Date(e.end).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}` : ""}
                      </p>
                      {e.description && <p className="mt-1 text-xs text-gray-600">{e.description}</p>}
                      <Badge className="mt-1">{e.type}</Badge>
                    </div>
                    <Button variant="ghost" onClick={() => setDeleting(e)} aria-label={`Delete ${e.title}`}>
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="p-4">
            <h2 className="mb-3 font-semibold">Upcoming</h2>
            {upcoming.length === 0 ? (
              <p className="text-sm text-gray-500">Nothing upcoming this month.</p>
            ) : (
              <ul className="space-y-2">
                {upcoming.map((e) => (
                  <li key={e.id} className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate">{e.title}</span>
                    <span className="shrink-0 text-xs text-gray-500">
                      {new Date(e.start).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New event">
        <div className="space-y-4">
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Event title" />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-gray-500">Start</label>
              <Input type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-500">End (optional)</label>
              <Input type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} />
            </div>
          </div>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description (optional)"
            rows={3}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            aria-label="Event type"
          >
            <option value="event">General</option>
            <option value="work">Work</option>
            <option value="personal">Personal</option>
            <option value="meeting">Meeting</option>
            <option value="reminder">Reminder</option>
          </select>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={save} disabled={!title.trim() || !start}>Create event</Button>
          </div>
        </div>
      </Modal>
      <Modal open={!!deleting} onClose={() => setDeleting(null)} title="Delete event?">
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
