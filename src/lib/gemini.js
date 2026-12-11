// Minimal Gemini REST client. Returns null when no key is configured or the call fails.
export async function gemini({ system, prompt, history = [], max = 300 }) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [...history.map((h) => ({ role: h.role, parts: [{ text: h.text }] })), { role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.4, maxOutputTokens: max },
      }),
    });
    const j = await r.json();
    return j?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("").trim() || null;
  } catch (e) {
    console.error("gemini error", e.message);
    return null;
  }
}
