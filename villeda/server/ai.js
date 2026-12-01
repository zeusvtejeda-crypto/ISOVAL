'use strict';
// Reutiliza el mismo proveedor/variables que whatsapp-assistant (AI_PROVIDER, GEMINI_API_KEY, ANTHROPIC_API_KEY).
const env = process.env;
const provider = () => (env.AI_PROVIDER || (env.ANTHROPIC_API_KEY ? 'anthropic' : 'gemini')).toLowerCase();

function status() {
  const p = provider();
  const key = p === 'anthropic' ? env.ANTHROPIC_API_KEY : env.GEMINI_API_KEY;
  return key
    ? { conectado: true, proveedor: p, detalle: `IA externa activa (${p}).` }
    : { conectado: false, proveedor: 'local', detalle: `Modo local activo. Falta ${p === 'anthropic' ? 'ANTHROPIC_API_KEY' : 'GEMINI_API_KEY'} para redactar con IA externa.`, falta: p === 'anthropic' ? 'ANTHROPIC_API_KEY' : 'GEMINI_API_KEY' };
}

// Devuelve { text, provider } o null si no hay conexión / falla. Nunca lanza.
async function complete(system, prompt) {
  const s = status(); if (!s.conectado) return null;
  try {
    const ctl = AbortSignal.timeout(20000);
    if (s.proveedor === 'anthropic') {
      const r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST', signal: ctl,
        headers: { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify({ model: env.ANTHROPIC_MODEL || 'claude-sonnet-5', max_tokens: 900, system, messages: [{ role: 'user', content: prompt }] }),
      });
      if (!r.ok) return null;
      const j = await r.json(); const text = j.content?.map((c) => c.text).join('') || '';
      return text ? { text, provider: 'anthropic' } : null;
    }
    const model = env.GEMINI_MODEL || 'gemini-flash-latest';
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${env.GEMINI_API_KEY}`, {
      method: 'POST', signal: ctl, headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: prompt }] }] }),
    });
    if (!r.ok) return null;
    const j = await r.json(); const text = j.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';
    return text ? { text, provider: 'gemini' } : null;
  } catch { return null; }
}
module.exports = { status, complete };
