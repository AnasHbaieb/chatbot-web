"use client";

import { useEffect, useRef, useState } from "react";

type Message = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "مرحبا! من أنت؟",
  "Explain JavaScript closures with an example",
  "اكتب لي رسالة قصيرة لطلب اجتماع",
];

function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `s-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState("default");
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setSessionId(makeId());
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  async function send(text?: string) {
    const content = (text ?? input).trim();
    if (content === "" || loading) return;

    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    setMessages((prev) => [...prev, { role: "user", content }]);
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: content, sessionId }),
      });
      const data = (await response.json()) as { reply?: string; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Request failed");
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply ?? "" },
      ]);
    } catch (error) {
      const reason = error instanceof Error ? error.message : "Unknown error";
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `⚠️ ${reason}` },
      ]);
    } finally {
      setLoading(false);
      textareaRef.current?.focus();
    }
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    void send();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void send();
    }
  }

  function handleInputChange(event: React.ChangeEvent<HTMLTextAreaElement>) {
    setInput(event.target.value);
    const el = event.target;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 168)}px`;
  }

  function newChat() {
    setMessages([]);
    setSessionId(makeId());
    setInput("");
  }

  const canSend = input.trim() !== "" && !loading;

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="brand">
            <span className="brand-mark" aria-hidden>
              ✦
            </span>
            <span className="brand-name">Chatbot</span>
          </div>
          <div className="header-actions">
            <span className="status">
              <span className="status-dot" aria-hidden />
              Online
            </span>
            <button className="new-chat" onClick={newChat} type="button">
              New chat
            </button>
          </div>
        </div>
      </header>

      <main className="main">
        <div className="thread">
          {messages.length === 0 && !loading ? (
            <div className="empty">
              <div className="empty-mark" aria-hidden>
                ✦
              </div>
              <h1 className="empty-title">How can I help you today?</h1>
              <p className="empty-sub">
                Ask anything in Arabic or English. Powered by an n8n workflow and
                Google Gemini.
              </p>
              <div className="chips">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    className="chip"
                    onClick={() => void send(suggestion)}
                    type="button"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {messages.map((message, index) => (
            <div key={index} className={`msg ${message.role}`}>
              {message.role === "assistant" ? (
                <span className="avatar" aria-hidden>
                  ✦
                </span>
              ) : null}
              <div className="bubble" dir="auto">
                {message.content}
              </div>
            </div>
          ))}

          {loading ? (
            <div className="msg assistant">
              <span className="avatar" aria-hidden>
                ✦
              </span>
              <div className="bubble typing" aria-label="Assistant is typing">
                <span className="dot" />
                <span className="dot" />
                <span className="dot" />
              </div>
            </div>
          ) : null}

          <div ref={bottomRef} />
        </div>
      </main>

      <footer className="composer-wrap">
        <form className="composer" onSubmit={handleSubmit}>
          <textarea
            ref={textareaRef}
            className="composer-input"
            placeholder="Message the chatbot…"
            rows={1}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            dir="auto"
          />
          <button
            className="send"
            type="submit"
            disabled={!canSend}
            aria-label="Send message"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
              <path
                d="M12 19V5M5 12l7-7 7 7"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </form>
        <p className="hint">Enter to send · Shift + Enter for a new line</p>
      </footer>
    </div>
  );
}
