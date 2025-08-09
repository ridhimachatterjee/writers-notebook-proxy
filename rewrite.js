export default async function handler(req, res) {
  try {
    const { text, style, system, model = "gpt-5-thinking" } = req.body || {};
    if (!text || !style) return res.status(400).json({ error: "Missing text/style" });

    const messages = [
      { role: "system", content: system || "You are a literary rewriter." },
      { role: "user", content: `Style: ${style}\n\nRewrite this, preserve meaning:\n\n${text}` }
    ];

    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ model, messages, temperature: 0.85 })
    });

    if (!r.ok) {
      const err = await r.text();
      return res.status(r.status).json({ error: err });
    }
    const j = await r.json();
    const out = j.choices?.[0]?.message?.content?.trim() || "";

    // allow browser calls from your local file
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.status(200).json({ text: out });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
