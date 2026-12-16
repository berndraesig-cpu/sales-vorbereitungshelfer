const ALLOWED_ORIGIN = "https://berndraesig-cpu.github.io";
const MODEL = "gpt-5.6-sol";

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders() }
  });
}

function extractText(data) {
  if (!data || !Array.isArray(data.output)) return "";
  const parts = [];
  for (const item of data.output) {
    if (item?.type !== "message" || !Array.isArray(item.content)) continue;
    for (const part of item.content) {
      if (part?.type === "output_text" && typeof part.text === "string") parts.push(part.text);
    }
  }
  return parts.join("\n").trim();
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { headers: corsHeaders() });
    if (request.method !== "POST") return json({ error: { message: "Nur POST-Anfragen sind erlaubt." } }, 405);

    const origin = request.headers.get("Origin");
    if (origin !== ALLOWED_ORIGIN) return json({ error: { message: "Nicht erlaubte Herkunft." } }, 403);

    let body;
    try { body = await request.json(); } catch { return json({ error: { message: "Ungültige Anfrage." } }, 400); }
    const input = typeof body?.input === "string" ? body.input.trim() : "";
    if (!input || input.length > 8000) return json({ error: { message: "Die Eingabe fehlt oder ist zu lang." } }, 400);

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ model: MODEL, input })
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      console.error("OpenAI request failed", response.status, data?.error?.type);
      return json({ error: { message: "Die KI-Anfrage konnte nicht verarbeitet werden." } }, 502);
    }

    const text = extractText(data);
    if (!text) return json({ error: { message: "Die KI lieferte keinen Text zurück." } }, 502);
    return json({ text, usage: data.usage ?? null });
  }
};
