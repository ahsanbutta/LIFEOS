"use client";

import { useCallback, useEffect, useState } from "react";
import { Button, Card, Input, Modal, Badge, PageHeader, EmptyState } from "@/components/ui";
import { Plus, Trash2, Map, GraduationCap } from "lucide-react";

type Roadmap = { id: string; title: string; description?: string | null; status: string };
type Skill = { id: string; name: string; level: number; category?: string | null };
type Plan = { id: string; roadmapId?: string | null; title: string; done: boolean };

export default function CareerPage() {
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [roadmapModal, setRoadmapModal] = useState(false);
  const [deleting, setDeleting] = useState<Roadmap | null>(null);
  const [error, setError] = useState("");

  const [roadmapTitle, setRoadmapTitle] = useState("");
  const [roadmapDesc, setRoadmapDesc] = useState("");
  const [skillName, setSkillName] = useState("");
  const [skillLevel, setSkillLevel] = useState(3);
  const [skillCategory, setSkillCategory] = useState("");
  const [newPlan, setNewPlan] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setLoading(true);
    const [rRes, sRes, pRes] = await Promise.all([
      fetch("/api/career"),
      fetch("/api/skills"),
      fetch("/api/learning-plans"),
    ]);
    const rJson = await rRes.json();
    const sJson = await sRes.json();
    const pJson = await pRes.json();
    if (rJson.ok) setRoadmaps(rJson.data);
    if (sJson.ok) setSkills(sJson.data);
    if (pJson.ok) setPlans(pJson.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function saveRoadmap() {
    const res = await fetch("/api/career", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: roadmapTitle.trim(), description: roadmapDesc.trim() || null }),
    });
    const json = await res.json();
    if (!json.ok) {
      setError(json.error || "Could not save roadmap");
      return;
    }
    setRoadmapModal(false);
    setRoadmapTitle("");
    setRoadmapDesc("");
    load();
  }

  async function confirmDelete() {
    if (!deleting) return;
    const res = await fetch(`/api/career/${deleting.id}`, { method: "DELETE" });
    const json = await res.json().catch(() => null);
    if (!json?.ok) {
      setError(json?.error || "Could not delete roadmap");
      setDeleting(null);
      return;
    }
    setDeleting(null);
    load();
  }

  async function addSkill() {
    const res = await fetch("/api/skills", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: skillName.trim(),
        level: skillLevel,
        category: skillCategory.trim() || null,
      }),
    });
    const json = await res.json();
    if (!json.ok) {
      setError(json.error || "Could not save skill");
      return;
    }
    setSkillName("");
    setSkillCategory("");
    setSkillLevel(3);
    load();
  }

  async function deleteSkill(id: string) {
    await fetch(`/api/skills/${id}`, { method: "DELETE" });
    load();
  }

  async function addPlan(roadmapId: string) {
    const text = (newPlan[roadmapId] ?? "").trim();
    if (!text) return;
    await fetch("/api/learning-plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roadmapId, title: text }),
    });
    setNewPlan((prev) => ({ ...prev, [roadmapId]: "" }));
    load();
  }

  async function togglePlan(plan: Plan) {
    await fetch(`/api/learning-plans/${plan.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ done: !plan.done }),
    });
    load();
  }

  async function deletePlan(id: string) {
    await fetch(`/api/learning-plans/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Career"
        subtitle="Roadmaps, learning plans and the skills behind them."
        actions={
          <Button onClick={() => { setError(""); setRoadmapModal(true); }}>
            <Plus className="mr-2 h-4 w-4" /> New roadmap
          </Button>
        }
      />

      {error && <p className="text-sm text-red-600">{error}</p>}

      {loading ? (
        <p className="text-sm text-gray-500">Loading career data...</p>
      ) : (
        <>
          <section>
            <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
              <Map className="h-5 w-5" /> Roadmaps
            </h2>
            {roadmaps.length === 0 ? (
              <EmptyState title="No roadmaps yet" description="Create a roadmap for the role or skill you are working toward." />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {roadmaps.map((roadmap) => {
                  const roadmapPlans = plans.filter((p) => p.roadmapId === roadmap.id);
                  const doneCount = roadmapPlans.filter((p) => p.done).length;
                  return (
                    <Card key={roadmap.id} className="p-5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-semibold">{roadmap.title}</h3>
                          {roadmap.description && (
                            <p className="mt-1 text-sm text-gray-600">{roadmap.description}</p>
                          )}
                        </div>
                        <Button variant="ghost" onClick={() => setDeleting(roadmap)} aria-label={`Delete ${roadmap.title}`}>
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                      <div className="mt-2 flex items-center gap-2 text-xs">
                        <Badge>{roadmap.status}</Badge>
                        {roadmapPlans.length > 0 && (
                          <span className="text-gray-500">
                            {doneCount}/{roadmapPlans.length} steps done
                          </span>
                        )}
                      </div>
                      {roadmapPlans.length > 0 && (
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-200">
                          <div
                            className="h-full rounded-full bg-blue-500"
                            style={{ width: `${(doneCount / roadmapPlans.length) * 100}%` }}
                          />
                        </div>
                      )}
                      <ul className="mt-3 space-y-2">
                        {roadmapPlans.map((plan) => (
                          <li key={plan.id} className="flex items-center gap-2 text-sm">
                            <input
                              type="checkbox"
                              checked={plan.done}
                              onChange={() => togglePlan(plan)}
                              className="h-4 w-4 accent-blue-600"
                              aria-label={plan.title}
                            />
                            <span className={plan.done ? "flex-1 text-gray-400 line-through" : "flex-1"}>{plan.title}</span>
                            <Button variant="ghost" onClick={() => deletePlan(plan.id)} aria-label={`Delete ${plan.title}`}>
                              <Trash2 className="h-3 w-3 text-red-600" />
                            </Button>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-3 flex gap-2">
                        <Input
                          value={newPlan[roadmap.id] ?? ""}
                          onChange={(e) => setNewPlan((prev) => ({ ...prev, [roadmap.id]: e.target.value }))}
                          placeholder="Add a learning step..."
                          onKeyDown={(e) => { if (e.key === "Enter") addPlan(roadmap.id); }}
                        />
                        <Button variant="outline" onClick={() => addPlan(roadmap.id)}>Add</Button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </section>

          <section>
            <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
              <GraduationCap className="h-5 w-5" /> Skills
            </h2>
            <Card className="p-4">
              <div className="flex flex-wrap gap-2">
                <Input
                  value={skillName}
                  onChange={(e) => setSkillName(e.target.value)}
                  placeholder="Skill name"
                  className="min-w-40 flex-1"
                />
                <Input
                  value={skillCategory}
                  onChange={(e) => setSkillCategory(e.target.value)}
                  placeholder="Category (optional)"
                  className="min-w-40 flex-1"
                />
                <select
                  value={skillLevel}
                  onChange={(e) => setSkillLevel(Number(e.target.value))}
                  className="rounded-md border border-gray-300 px-3 py-2 text-sm"
                  aria-label="Skill level"
                >
                  {[1, 2, 3, 4, 5].map((l) => (
                    <option key={l} value={l}>Level {l}</option>
                  ))}
                </select>
                <Button onClick={addSkill} disabled={!skillName.trim()}>Add skill</Button>
              </div>
              {skills.length === 0 ? (
                <p className="mt-4 text-sm text-gray-500">No skills yet — add one above.</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {skills.map((skill) => (
                    <li key={skill.id} className="flex items-center gap-3">
                      <div className="w-40 shrink-0">
                        <span className="text-sm font-medium">{skill.name}</span>
                        {skill.category && <span className="ml-2 text-xs text-gray-500">{skill.category}</span>}
                      </div>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-200">
                        <div className="h-full rounded-full bg-emerald-500" style={{ width: `${(skill.level / 5) * 100}%` }} />
                      </div>
                      <span className="w-10 text-right text-sm text-gray-600">{skill.level}/5</span>
                      <Button variant="ghost" onClick={() => deleteSkill(skill.id)} aria-label={`Delete ${skill.name}`}>
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </section>
        </>
      )}

      <Modal open={roadmapModal} onClose={() => setRoadmapModal(false)} title="New roadmap">
        <div className="space-y-4">
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Input value={roadmapTitle} onChange={(e) => setRoadmapTitle(e.target.value)} placeholder="Roadmap title (e.g. Senior Full-Stack Developer)" />
          <textarea
            value={roadmapDesc}
            onChange={(e) => setRoadmapDesc(e.target.value)}
            placeholder="Description (optional)"
            rows={3}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setRoadmapModal(false)}>Cancel</Button>
            <Button onClick={saveRoadmap} disabled={!roadmapTitle.trim()}>Create roadmap</Button>
          </div>
        </div>
      </Modal>
      <Modal open={!!deleting} onClose={() => setDeleting(null)} title="Delete roadmap?">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            This will permanently delete “{deleting?.title}” and its learning plans. This cannot be undone.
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
