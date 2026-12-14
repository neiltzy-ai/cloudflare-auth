import { Hono } from "hono";

export type AIMode = "chat" | "coding" | "creative" | "prompt";

export interface NeilTzyEnv {
  AUTH_DB: D1Database;
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
}

const SYSTEM_PROMPTS: Record<AIMode, string> = {
  chat: "Kamu adalah NeilTzy AI Assistant yang cerdas, jelas, ringkas, dan membantu dalam Bahasa Indonesia.",
  coding:
    "Kamu adalah NeilTzy AI Coding Engineer. Berikan kode yang bersih, aman, TypeScript/JavaScript/Python modern, lengkap dengan penjelasan singkat dan cara perbaikan bug.",
  creative:
    "Kamu adalah NeilTzy Creative Studio Director. Hasilkan ide konten, copywriting, hook, skrip, dan konsep kreatif yang menarik, terstruktur, dan siap pakai.",
  prompt:
    "Kamu adalah NeilTzy Prompt Architect. Ubah ide singkat pengguna menjadi prompt terstruktur (Role, Context, Task, Constraints, Output Format) yang siap disalin ke model AI.",
};

function resolveUserId(c: { get: (k: string) => unknown; req: { header: (k: string) => string | undefined } }): string {
  const user = c.get("user") as { id?: string; sub?: string; email?: string } | undefined;
  if (user?.id) return String(user.id);
  if (user?.sub) return String(user.sub);
  if (user?.email) return String(user.email);
  const headerUser = c.req.header("x-user-id");
  return headerUser && headerUser.trim() ? headerUser.trim() : "guest-user";
}

async function callGemini(apiKey: string, model: string, mode: AIMode, prompt: string): Promise<string> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system_instruction: {
        parts: [{ text: SYSTEM_PROMPTS[mode] || SYSTEM_PROMPTS.chat || "You are NeilTzy AI." }],
      },
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errText.slice(0, 300)}`);
  }

  const data = (await res.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };

  return (
    data.candidates?.[0]?.content?.parts
      ?.map((p) => p.text ?? "")
      .join("")
      .trim() || "Tidak ada respons teks dari Gemini."
  );
}

export function createNeilTzyRouter() {
  const api = new Hono<{ Bindings: NeilTzyEnv }>();

  api.get("/health", (c) => {
    return c.json({
      ok: true,
      app: "NeilTzy AI",
      hasGeminiKey: Boolean(c.env.GEMINI_API_KEY),
      model: c.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    });
  });

  api.get("/sessions", async (c) => {
    const userId = resolveUserId(c);
    const { results } = await c.env.AUTH_DB.prepare(
      "SELECT id, mode, title, created_at, updated_at FROM ai_sessions WHERE user_id = ? ORDER BY updated_at DESC LIMIT 30"
    )
      .bind(userId)
      .all();

    return c.json({ sessions: results ?? [] });
  });

  api.get("/sessions/:id/messages", async (c) => {
    const userId = resolveUserId(c);
    const sessionId = c.req.param("id");
    const { results } = await c.env.AUTH_DB.prepare(
      "SELECT id, role, content, created_at FROM ai_messages WHERE session_id = ? AND user_id = ? ORDER BY created_at ASC"
    )
      .bind(sessionId, userId)
      .all();

    return c.json({ messages: results ?? [] });
  });

  api.post("/generate", async (c) => {
    const userId = resolveUserId(c);
    const body = (await c.req.json().catch(() => null)) as {
      mode?: AIMode;
      prompt?: string;
      sessionId?: string;
      extraContext?: string;
    } | null;

    const mode: AIMode =
      body?.mode === "coding" || body?.mode === "creative" || body?.mode === "prompt"
        ? body.mode
        : "chat";

    const rawPrompt = (body?.prompt || "").trim();
    if (!rawPrompt) {
      return c.json({ error: "Prompt tidak boleh kosong." }, 400);
    }

    const combinedPrompt = body?.extraContext?.trim()
      ? `${rawPrompt}\n\nKonteks tambahan:\n${body.extraContext.trim()}`
      : rawPrompt;

    const apiKey = c.env.GEMINI_API_KEY;
    if (!apiKey) {
      return c.json(
        { error: "GEMINI_API_KEY belum diatur di environment Worker." },
        500
      );
    }

    const sessionId =
      body?.sessionId && body.sessionId.trim()
        ? body.sessionId.trim()
        : crypto.randomUUID();
    const title = rawPrompt.slice(0, 60);
    const now = new Date().toISOString();

    await c.env.AUTH_DB.prepare(
      `INSERT INTO ai_sessions (id, user_id, mode, title, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET updated_at = excluded.updated_at`
    )
      .bind(sessionId, userId, mode, title, now, now)
      .run();

    const userMsgId = crypto.randomUUID();
    await c.env.AUTH_DB.prepare(
      "INSERT INTO ai_messages (id, session_id, user_id, role, content, created_at) VALUES (?, ?, ?, 'user', ?, ?)"
    )
      .bind(userMsgId, sessionId, userId, rawPrompt, now)
      .run();

    try {
   const model = c.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
   const reply = await callGemini(apiKey, model, mode, combinedPrompt);

   const aiMsgId = crypto.randomUUID();
   const replyTime = new Date().toISOString();
   await c.env.AUTH_DB.prepare(
     "INSERT INTO ai_messages (id, session_id, user_id, role, content, created_at) VALUES (?, ?, ?, 'assistant', ?, ?)"
   )
     .bind(aiMsgId, sessionId, userId, reply, replyTime)
     .run();

   return c.json({
     sessionId,
     mode,
     reply,
   });
 } catch (err: unknown) {
   const msg = err instanceof Error ? err.message : String(err);
   return c.json({ error: msg || "Gagal memproses permintaan AI." }, 502);
 }
  });

  return api;
}
