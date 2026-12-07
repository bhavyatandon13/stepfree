"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ChatTurn } from "@/lib/chatbot";
import { chatLines } from "@/lib/chatMarkup";

const GREETING: ChatTurn = {
  role: "assistant",
  content:
    "Hi! Tell me your parent's wheelchair width and the city you're visiting, and I'll check which hotels and taxis it fits. You can write in English, Hindi or a mix (Hinglish).\n\nNamaste! Apne parent ki wheelchair ki chaudai aur shehar batayein, main check karunga kaunse hotel aur taxi theek rahenge.",
};
const SUGGESTIONS = [
  "My father's chair is 66 cm, going to Goa",
  "Mummy ki wheelchair 26 inch hai, Mumbai jaana hai",
  "Wheelchair taxis in Delhi?",
  "I want to talk to a person",
];

function Reply({ text }: { text: string }) {
  return (
    <>
      {chatLines(text).map((line, i) => (
        <p key={i} className={line.length ? "" : "h-2"}>
          {line.map((s, j) =>
            s.kind === "bold" ? <strong key={j}>{s.text}</strong>
            : s.kind === "link" ? (s.href.startsWith("/")
                ? <Link key={j} href={s.href} className="font-semibold text-brand underline">{s.text}</Link>
                : <a key={j} href={s.href} className="font-semibold text-brand underline">{s.text}</a>)
            : <span key={j}>{s.text}</span>,
          )}
        </p>
      ))}
    </>
  );
}

// StepFree's chatbot: a button in the corner that opens a chat panel on every page.
export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<ChatTurn[]>([GREETING]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const pendingRef = useRef("");

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [turns, sending]);
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // A message that wasn't answered goes back into the box, so sending again doesn't show (and send) it twice.
  function failed(message: string) {
    setTurns((t) => (t.at(-1)?.role === "user" ? t.slice(0, -1) : t));
    setDraft((d) => d || pendingRef.current);
    setError(message);
  }

  async function send(text: string) {
    const content = text.trim();
    if (!content || sending) return;
    pendingRef.current = content;
    const next: ChatTurn[] = [...turns, { role: "user", content }];
    setTurns(next);
    setDraft("");
    setError(null);
    setSending(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const data = await res.json();
      if (res.ok) {
        setTurns([...next, { role: "assistant", content: data.reply }]);
      } else {
        failed(data.error ?? "Sorry, something went wrong. Please try again.");
      }
    } catch {
      failed("We couldn't reach StepFree. Check your internet and try again.");
    } finally {
      setSending(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={false}
        className="lift fixed bottom-4 right-4 z-30 flex items-center gap-2 rounded-full bg-brand px-5 py-3 font-bold text-white shadow-xl hover:bg-brand-dark"
      >
        <span aria-hidden>💬</span> Ask StepFree
      </button>
    );
  }

  return (
    <div
      role="dialog"
      aria-label="StepFree chat"
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      className="fixed inset-x-2 bottom-2 z-[45] flex max-h-[80vh] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white text-gray-900 shadow-2xl sm:inset-x-auto sm:right-4 sm:bottom-4 sm:w-96"
    >
      <div className="flex items-center justify-between bg-brand px-4 py-3 text-white">
        <p className="font-bold">💬 Ask StepFree</p>
        <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-full px-2 text-xl leading-none hover:bg-white/20">
          ×
        </button>
      </div>

      <div ref={listRef} aria-live="polite" className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
        {turns.map((t, i) => (
          <div key={i} className={t.role === "user" ? "ml-8 rounded-2xl rounded-br-sm bg-brand px-3 py-2 text-white" : "mr-6 space-y-1 rounded-2xl rounded-bl-sm bg-violet-50 px-3 py-2"}>
            {t.role === "user" ? <p className="whitespace-pre-wrap">{t.content}</p> : <Reply text={t.content} />}
          </div>
        ))}
        {sending && <p className="mr-6 rounded-2xl bg-violet-50 px-3 py-2 text-muted">Checking… this can take a few seconds.</p>}
        {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-red-800">{error}</p>}
        {turns.length === 1 && !sending && (
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" onClick={() => send(s)} className="rounded-full border border-brand px-3 py-1 text-xs font-semibold text-brand hover:bg-violet-50">
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(draft);
        }}
        className="border-t border-gray-200 p-3"
      >
        <div className="flex items-end gap-2">
          <label htmlFor="chat-input" className="sr-only">Your message</label>
          <textarea
            id="chat-input"
            ref={inputRef}
            rows={2}
            maxLength={1500}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(draft);
              }
            }}
            placeholder="Type in English, Hindi or Hinglish…"
            className="flex-1 resize-none rounded-xl border border-gray-300 p-2 text-sm"
          />
          <button type="submit" disabled={sending || !draft.trim()} className="rounded-xl bg-accent px-4 py-2 font-bold text-slate-900 disabled:opacity-50">
            Send
          </button>
        </div>
        <p className="mt-2 text-[11px] leading-snug text-muted">
          Answers use Claude (through OpenRouter) and StepFree&apos;s sample data. Chats aren&apos;t saved unless you ask for a person. <Link href="/privacy" className="underline">Privacy</Link>
        </p>
      </form>
    </div>
  );
}
