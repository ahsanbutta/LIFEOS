"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Button, Card, Input, Modal, Badge, PageHeader, EmptyState } from "@/components/ui";
import { Upload, Trash2, Download, FileText } from "lucide-react";

type Doc = {
  id: string;
  name: string;
  category?: string | null;
  expiryDate?: string | null;
  fileSize?: number | null;
  createdAt: string;
};

function expiryState(expiryDate?: string | null): { label: string; variant: "danger" | "warning" | "success" | "default" } {
  if (!expiryDate) return { label: "No expiry", variant: "default" };
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const exp = new Date(expiryDate);
  const days = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (days < 0) return { label: "Expired", variant: "danger" };
  if (days <= 30) return { label: `Expiring soon — ${days}d left`, variant: "warning" };
  return { label: "OK", variant: "success" };
}

export default function DocumentsPage() {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState<Doc | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/documents");
    const json = await res.json();
    if (json.ok) setDocs(json.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function upload(e?: FormEvent) {
    e?.preventDefault();
    if (!file) {
      setError("Choose a file to upload.");
      return;
    }
    setUploading(true);
    setError("");
    const form = new FormData();
    form.append("file", file);
    form.append("name", name.trim() || file.name);
    if (category.trim()) form.append("category", category.trim());
    if (expiryDate) form.append("expiryDate", expiryDate);
    const res = await fetch("/api/documents", { method: "POST", body: form });
    const json = await res.json();
    setUploading(false);
    if (!json.ok) {
      setError(json.error || "Upload failed");
      return;
    }
    setName("");
    setCategory("");
    setExpiryDate("");
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    load();
  }

  async function confirmDelete() {
    if (!deleting) return;
    const res = await fetch(`/api/documents/${deleting.id}`, { method: "DELETE" });
    const json = await res.json().catch(() => null);
    if (!json?.ok) {
      setError(json?.error || "Could not delete document");
      setDeleting(null);
      return;
    }
    setDeleting(null);
    load();
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Documents" subtitle="Keep important files in one place with expiry reminders." />

      <Card className="p-4">
        <form onSubmit={upload} className="space-y-4">
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              const dropped = e.dataTransfer.files?.[0];
              if (dropped) {
                setFile(dropped);
                if (!name) setName(dropped.name.replace(/\.[^.]+$/, ""));
              }
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 text-center ${dragOver ? "border-emerald-500 bg-emerald-50" : "border-gray-300"}`}
          >
            <Upload className="mb-2 h-8 w-8 text-gray-400" />
            <p className="text-sm text-gray-600">
              {file ? file.name : "Drag a file here, or click to choose one"}
            </p>
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={(e) => {
                const picked = e.target.files?.[0];
                if (picked) {
                  setFile(picked);
                  if (!name) setName(picked.name.replace(/\.[^.]+$/, ""));
                }
              }}
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="grid gap-3 sm:grid-cols-3">
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Document name" />
            <Input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category (e.g. ID, Insurance)" />
            <div>
              <label className="mb-1 block text-xs text-gray-500">Expiry date (optional)</label>
              <Input type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
            </div>
          </div>
          <Button type="submit" disabled={!file || uploading}>
            {uploading ? "Uploading..." : "Upload document"}
          </Button>
        </form>
      </Card>

      {loading ? (
        <p className="text-sm text-gray-500">Loading documents...</p>
      ) : docs.length === 0 ? (
        <EmptyState title="No documents yet" description="Upload your first document above." />
      ) : (
        <div className="space-y-3">
          {docs.map((doc) => {
            const exp = expiryState(doc.expiryDate);
            return (
              <Card key={doc.id} className="flex flex-wrap items-center gap-3 p-4">
                <FileText className="h-5 w-5 shrink-0 text-gray-400" />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{doc.name}</p>
                  <p className="text-xs text-gray-500">
                    {doc.category ? `${doc.category} · ` : ""}
                    {doc.fileSize ? `${(doc.fileSize / 1024).toFixed(1)} KB` : ""}
                    {doc.expiryDate ? ` · Expires ${new Date(doc.expiryDate).toLocaleDateString()}` : ""}
                  </p>
                </div>
                <Badge variant={exp.variant}>{exp.label}</Badge>
                <a
                  href={`/api/documents/${doc.id}?download=1`}
                  className="inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm text-blue-600 hover:bg-blue-50"
                >
                  <Download className="h-4 w-4" /> Download
                </a>
                <Button variant="ghost" onClick={() => setDeleting(doc)} aria-label={`Delete ${doc.name}`}>
                  <Trash2 className="h-4 w-4 text-red-600" />
                </Button>
              </Card>
            );
          })}
        </div>
      )}
      <Modal open={!!deleting} onClose={() => setDeleting(null)} title="Delete document?">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            This will permanently delete “{deleting?.name}” and its file. This cannot be undone.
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
