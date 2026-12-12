import { useEffect, useMemo, useRef, useState } from "react";
import { useLang, useStrings } from "../App.jsx";
import health from "../../../content/health.json";
import { buildIndex, answerQuestion } from "../lib/retrieval.js";
import { HealthGirl } from "./Illustrations.jsx";

// Floating AI assistant. Tries the server first (POST /api/ask), and
// falls back to the on-device retrieval over the verified health
// content whenever the server is unreachable, so the assistant works
// offline too. Rendered only in the "app" view, never in NotesScreen.
export default function Assistant() {
  const lang = useLang();
  const t = useStrings();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [messages, setMessages] = useState(() => [
    { role: "assistant", greeting: true, text: "", sources: null, offline: false },
  ]);
  const listRef = useRef(null);

  // Build the offline index once; it is reused for every fallback answer.
  const index = useMemo(() => buildIndex(health), []);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, thinking, open]);

  async function askServer(question) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, lang }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.refused) {
        return { text: data.answer || t.assistantRefused, sources: [], offline: false };
      }
      return {
        text: data.answer || t.assistantRefused,
        sources: Array.isArray(data.sources) ? data.sources : [],
        offline: false,
      };
    } finally {
      clearTimeout(timer);
    }
  }

  function askOffline(question) {
    const result = answerQuestion(index, question, lang);
    if (!result) {
      return { text: t.assistantRefused, sources: [], offline: false };
    }
    return {
      text: result.answer,
      sources: [{ title: result.source, url: null }],
      offline: true,
    };
  }

  async function send() {
    const question = input.trim();
    if (!question || thinking) return;
    setInput("");
    setMessages((prev) => [
      ...prev,
      { role: "user", greeting: false, text: question, sources: null, offline: false },
    ]);
    setThinking(true);
    let reply;
    try {
      reply = await askServer(question);
    } catch {
      // Server down, network error, timeout or bad status: answer offline.
      reply = askOffline(question);
    }
    setThinking(false);
    setMessages((prev) => [
      ...prev,
      { role: "assistant", greeting: false, text: reply.text, sources: reply.sources, offline: reply.offline },
    ]);
  }

  return (
    <div className="assistant">
      {open && (
        <div className="assistant-panel" role="dialog" aria-label={t.assistantTitle}>
          <div className="assistant-header">
            <span className="assistant-header-art" aria-hidden="true">
              <HealthGirl />
            </span>
            <span className="assistant-title">{t.assistantTitle}</span>
            <button
              className="assistant-close"
              onClick={() => setOpen(false)}
              aria-label={t.assistantClose}
            >
              &times;
            </button>
          </div>
          <div className="assistant-messages" ref={listRef} aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={`assistant-msg assistant-msg-${m.role}`}>
                <p>{m.greeting ? t.assistantGreeting : m.text}</p>
                {m.sources && m.sources.length > 0 && (
                  <div className="assistant-sources">
                    {m.sources.map((s, j) => (
                      <span key={j} className="source">
                        {t.sourceLabel}:{" "}
                        {s.url ? (
                          <a href={s.url} target="_blank" rel="noreferrer">{s.title}</a>
                        ) : (
                          s.title
                        )}
                      </span>
                    ))}
                  </div>
                )}
                {m.offline && (
                  <span className="assistant-offline">{t.assistantOfflineNote}</span>
                )}
              </div>
            ))}
            {thinking && (
              <div className="assistant-msg assistant-msg-assistant assistant-thinking">
                {t.assistantThinking}
                <span className="assistant-dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
              </div>
            )}
          </div>
          <div className="assistant-input-row">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") send(); }}
              placeholder={t.assistantPlaceholder}
              aria-label={t.assistantTitle}
            />
            <button
              className="btn-solid assistant-send"
              onClick={send}
              disabled={!input.trim() || thinking}
            >
              {t.assistantSend}
            </button>
          </div>
        </div>
      )}
      <button
        className="assistant-fab"
        onClick={() => setOpen((o) => !o)}
        aria-label={t.assistantTitle}
        aria-expanded={open}
      >
        {open ? (
          <span className="assistant-fab-close" aria-hidden="true">&times;</span>
        ) : (
          <span className="assistant-fab-art" aria-hidden="true">
            <HealthGirl />
          </span>
        )}
      </button>
    </div>
  );
}
