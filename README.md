# Chatbot Web

A simple ChatGPT-like web interface connected to an **n8n workflow** chatbot backend that uses **Google Gemini**.

## Architecture

```
Browser (Next.js UI)
  └─ POST /api/chat  (Next.js API route, server-side proxy)
       └─ POST n8n Webhook  →  AI Agent (Gemini + per-session memory)
            └─ { reply: "..." }
```

- **Frontend:** Next.js App Router + TypeScript, one chat page (`components/Chat.tsx`).
- **Backend:** n8n workflow `Chatbot Backend`
  - Webhook `POST /webhook/chatbot` → normalizes `{ message, sessionId }`
  - AI Agent powered by Google Gemini with a simple memory (window of 10 messages per session)
  - Responds with JSON `{ "reply": "..." }`

## Run locally

```bash
npm install
cp .env.example .env.local   # then edit if needed
npm run dev
```

Open http://localhost:3000

## Environment variables

| Variable         | Description                                |
| ---------------- | ------------------------------------------ |
| `N8N_WEBHOOK_URL` | Production webhook URL of the n8n workflow |

The same variable must be set in **Vercel → Project → Settings → Environment Variables**.

## Deploy

- GitHub: this repository
- Vercel: imported from the GitHub repo, environment variable `N8N_WEBHOOK_URL` set in the project settings.
