// Cloudflare Worker: урилгын хариуг Telegram бот руу дамжуулна.
// Secrets: BOT_TOKEN, CHAT_ID   |   Variable: ALLOWED_ORIGIN (жишээ: https://NAME.github.io)
export default {
  async fetch(req, env) {
    const cors = {
      "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "POST" || req.headers.get("Origin") !== env.ALLOWED_ORIGIN) {
      return new Response("Forbidden", { status: 403, headers: cors });
    }
    let body;
    try { body = await req.json(); } catch { return new Response("Bad request", { status: 400, headers: cors }); }
    const name = String(body.name || "").trim().slice(0, 40);
    if (!name) return new Response("Name required", { status: 400, headers: cors });
    const text = body.coming
      ? "🎉 " + name + " — ирнэ"
      : "😔 " + name + " — ирж чадахгүй";
    const r = await fetch("https://api.telegram.org/bot" + env.BOT_TOKEN + "/sendMessage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: env.CHAT_ID, text }),
    });
    return new Response(JSON.stringify({ ok: r.ok }), {
      status: r.ok ? 200 : 502,
      headers: { ...cors, "Content-Type": "application/json" },
    });
  },
};
