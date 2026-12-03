"use client";

import { useRef, useState } from "react";
import { Bot, Check, Send, Sparkles, User, X } from "lucide-react";

interface ProposedAction {
  type: "create_task";
  payload: { title: string; dueDate?: string; priority?: "low" | "medium" | "high" };
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  proposedAction?: ProposedAction | null;
  aiProvider?: "openai" | "rules";
  aiConfigured?: boolean;
}

const QUICK_PROMPTS = [
  "What do I have due today?",
  "Summarize my spending",
  "Suggest tasks for tomorrow",
];

export default function AssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hi, I'm your LifeOS assistant. I can check your tasks, spending, goals, calendar and documents — ask me anything about your day.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [provider, setProvider] = useState<{ aiProvider: "openai" | "rules"; aiConfigured: boolean } | null>(null);
  const [pendingAction, setPendingAction] = useState<ProposedAction | null>(null);
  const [pendingActionMessage, setPendingActionMessage] = useState<string>("");
  const bottomRef = useRef<HTMLDivElement>(null);

  async function send(message: string, confirmAction = false, action?: ProposedAction) {
    if (!message.trim() || loading) return;
    setError(null);
    setLoading(true);
    if (!confirmAction) {
      setMessages((prev) => [...prev, { role: "user", content: message }]);
      setInput("");
    }
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, confirmAction, action }),
      });
      const json = await res.json();
      if (!json.ok) {
        setError(json.error ?? "Something went wrong.");
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: json.error ?? "Something went wrong. Please try again." },
        ]);
        return;
      }
      const data = json.data;
      setProvider({ aiProvider: data.aiProvider, aiConfigured: data.aiConfigured });
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply,
          proposedAction: data.proposedAction ?? null,
          aiProvider: data.aiProvider,
          aiConfigured: data.aiConfigured,
        },
      ]);
      if (data.proposedAction && data.needsConfirmation) {
        setPendingAction(data.proposedAction);
        setPendingActionMessage(message);
      } else {
        setPendingAction(null);
      }
    } catch {
      setError("Could not reach the assistant. Please try again.");
    } finally {
      setLoading(false);
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }

  async function confirmAction() {
    if (!pendingAction) return;
    const action = pendingAction;
    setPendingAction(null);
    await send(pendingActionMessage || "Yes, do it.", true, action);
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-8rem)] max-w-3xl flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <Sparkles className="h-6 w-6" /> AI Assistant
        </h1>
        {provider ? (
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              provider.aiProvider === "openai"
                ? "bg-green-100 text-green-800"
                : "bg-amber-100 text-amber-800"
            }`}
          >
            {provider.aiProvider === "openai" ? "OpenAI connected" : "Built-in assistant"}
            {!provider.aiConfigured && " — AI key not configured"}
          </span>
        ) : (
          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
            Built-in assistant
          </span>
        )}
      </div>

      {!provider?.aiConfigured && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          AI key not configured — using built-in assistant. Set OPENAI_API_KEY to enable OpenAI replies.
        </p>
      )}

      <div className="flex-1 space-y-4 overflow-y-auto rounded-xl border bg-white p-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : ""}`}>
            {msg.role === "assistant" && (
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100">
                <Bot className="h-4 w-4 text-indigo-600" />
              </span>
            )}
            <div
              className={`max-w-[80%] whitespace-pre-line rounded-2xl px-4 py-2 text-sm ${
                msg.role === "user" ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-900"
              }`}
            >
              {msg.content}
            </div>
            {msg.role === "user" && (
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-200">
                <User className="h-4 w-4 text-gray-600" />
              </span>
            )}
          </div>
        ))}

        {pendingAction && (
          <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4">
            <p className="text-sm font-medium text-indigo-900">Suggested action</p>
            <p className="mt-1 text-sm text-indigo-800">
              Create task: <strong>{pendingAction.payload.title}</strong>
              {pendingAction.payload.dueDate ? ` — due ${new Date(pendingAction.payload.dueDate).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}` : ""}
              {pendingAction.payload.priority ? ` (${pendingAction.payload.priority} priority)` : ""}
            </p>
            <div className="mt-3 flex gap-2">
              <button
                onClick={confirmAction}
                disabled={loading}
                className="flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                <Check className="h-4 w-4" /> Confirm
              </button>
              <button
                onClick={() => setPendingAction(null)}
                className="flex items-center gap-1 rounded-lg border px-3 py-1.5 text-sm font-medium hover:bg-white"
              >
                <X className="h-4 w-4" /> Cancel
              </button>
            </div>
          </div>
        )}

        {loading && <p className="text-sm text-gray-500">Thinking…</p>}
        <div ref={bottomRef} />
      </div>

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <div className="flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            onClick={() => send(q)}
            disabled={loading}
            className="rounded-full border px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send(input)}
          placeholder="Ask about your tasks, spending, goals…"
          className="flex-1 rounded-xl border px-4 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
        />
        <button
          onClick={() => send(input)}
          disabled={loading || !input.trim()}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          <Send className="h-4 w-4" /> Send
        </button>
      </div>
    </div>
  );
}
