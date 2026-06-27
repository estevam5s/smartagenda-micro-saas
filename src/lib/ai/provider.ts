import "server-only";

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };
export function hasAIKey() {
  return !!(process.env.ANTHROPIC_API_KEY || process.env.OPENAI_API_KEY || process.env.GOOGLE_AI_API_KEY);
}
const encoder = new TextEncoder();

export async function streamChat(messages: ChatMessage[], opts?: { temperature?: number; maxTokens?: number }): Promise<ReadableStream<Uint8Array>> {
  const temperature = opts?.temperature ?? 0.5;
  const max_tokens = opts?.maxTokens ?? 1200;
  if (process.env.ANTHROPIC_API_KEY) return streamAnthropic(messages, temperature, max_tokens);
  if (process.env.OPENAI_API_KEY) return streamOpenAI(messages, temperature, max_tokens);
  throw new Error("IA não configurada. Defina ANTHROPIC_API_KEY ou OPENAI_API_KEY.");
}

async function streamAnthropic(messages: ChatMessage[], temperature: number, max_tokens: number) {
  const system = messages.filter((m) => m.role === "system").map((m) => m.content).join("\n");
  const rest = messages.filter((m) => m.role !== "system");
  const model = process.env.AI_MODEL || "claude-haiku-4-5-20251001";
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST", headers: { "x-api-key": process.env.ANTHROPIC_API_KEY!, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model, system, messages: rest, max_tokens, temperature, stream: true }),
  });
  if (!res.ok || !res.body) throw new Error(`Anthropic: ${res.status}`);
  return sseToText(res.body, (j) => j.type === "content_block_delta" ? j.delta?.text : undefined);
}
async function streamOpenAI(messages: ChatMessage[], temperature: number, max_tokens: number) {
  const model = process.env.AI_MODEL_OPENAI || "gpt-4o-mini";
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST", headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ model, messages, temperature, max_tokens, stream: true }),
  });
  if (!res.ok || !res.body) throw new Error(`OpenAI: ${res.status}`);
  return sseToText(res.body, (j) => j.choices?.[0]?.delta?.content);
}
function sseToText(body: ReadableStream<Uint8Array>, pick: (j: any) => string | undefined) {
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      const reader = body.getReader(); const decoder = new TextDecoder(); let buf = "";
      while (true) {
        const { done, value } = await reader.read(); if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n"); buf = lines.pop() || "";
        for (const line of lines) {
          if (!line.startsWith("data:")) continue;
          const data = line.slice(5).trim(); if (!data || data === "[DONE]") continue;
          try { const t = pick(JSON.parse(data)); if (t) controller.enqueue(encoder.encode(t)); } catch {}
        }
      }
      controller.close();
    },
  });
}
