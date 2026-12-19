import { NextResponse } from "next/server";

const DEFAULT_WEBHOOK_URL =
  "https://inspectable-enchantedly-neomi.ngrok-free.dev/webhook/chatbot";

export async function POST(request: Request) {
  let payload: { message?: unknown; sessionId?: unknown };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const message = payload.message;
  if (typeof message !== "string" || message.trim() === "") {
    return NextResponse.json({ error: "message is required" }, { status: 400 });
  }
  const sessionId =
    typeof payload.sessionId === "string" && payload.sessionId !== ""
      ? payload.sessionId
      : "default";

  const webhookUrl = process.env.N8N_WEBHOOK_URL ?? DEFAULT_WEBHOOK_URL;

  try {
    const upstream = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // Skipped by ngrok's browser warning page; harmless for other hosts.
        "ngrok-skip-browser-warning": "true",
      },
      body: JSON.stringify({ message, sessionId }),
      cache: "no-store",
      signal: AbortSignal.timeout(90_000),
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { error: `n8n webhook responded with ${upstream.status}` },
        { status: 502 },
      );
    }

    const data = (await upstream.json()) as { reply?: unknown };
    return NextResponse.json({
      reply: typeof data.reply === "string" ? data.reply : JSON.stringify(data),
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: `Could not reach the n8n workflow: ${reason}` },
      { status: 502 },
    );
  }
}
