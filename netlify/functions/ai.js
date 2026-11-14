// netlify/functions/ai.js — ESM (package.json: "type": "module")
const MODEL = 'llama-3.3-70b-versatile'
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
const SYSTEM =
  'Ту маслиҳатчии шахсии барномаи «Интизоми Мақсаднок» ҳастӣ. ' +
  'Танҳо бо забони тоҷикӣ (хати кирилликӣ), кӯтоҳ, дӯстона ва амалӣ ҷавоб деҳ. ' +
  'Ба мавзӯъҳои динӣ дохил нашав; ба вақт, таҳсил, саломатӣ ва одатҳо тамаркуз кун.'

const HEADERS = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
const reply = (statusCode, body) => ({ statusCode, headers: HEADERS, body: JSON.stringify(body) })

export const handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 204,
      headers: { ...HEADERS, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' },
      body: '',
    }
  }
  if (event.httpMethod !== 'POST') return reply(405, { error: 'Method not allowed' })

  const key = process.env.GROQ_API_KEY
  if (!key) {
    console.error('GROQ_API_KEY is not set at runtime')
    return reply(500, { error: 'GROQ_API_KEY is not set' })
  }
  if (typeof fetch !== 'function') {
    console.error('fetch is not available in this Node runtime')
    return reply(500, { error: 'fetch is not available (Node < 18)' })
  }

  let data
  try {
    const raw = event.isBase64Encoded
      ? Buffer.from(event.body || '', 'base64').toString('utf8')
      : event.body || ''
    data = JSON.parse(raw || '{}')
  } catch {
    return reply(400, { error: 'Invalid JSON' })
  }

  const text = String(data.text ?? '').trim().slice(0, 500)
  const ctx = String(data.ctx ?? '').trim().slice(0, 400)
  if (!text) return reply(400, { error: 'text is required' })

  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), 8500)
  try {
    const res = await fetch(GROQ_URL, {
      method: 'POST',
      signal: ctl.signal,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.7,
        max_tokens: 400,
        messages: [
          { role: 'system', content: ctx ? `${SYSTEM}\nКонтексти корбар: ${ctx}` : SYSTEM },
          { role: 'user', content: text },
        ],
      }),
    })
    const raw = await res.text()
    if (!res.ok) {
      console.error('Groq error', res.status, raw.slice(0, 500))
      return reply(500, { error: `Groq ${res.status}`, status: res.status })
    }
    let json
    try {
      json = JSON.parse(raw)
    } catch {
      console.error('Groq returned non-JSON:', raw.slice(0, 300))
      return reply(500, { error: 'Groq returned non-JSON' })
    }
    const answer = json?.choices?.[0]?.message?.content?.trim()
    if (!answer) return reply(500, { error: 'Empty answer from Groq' })
    return reply(200, { answer })
  } catch (e) {
    console.error('AI function failed:', e?.message || e)
    return reply(500, { error: e?.name === 'AbortError' ? 'Groq timeout' : 'Internal error' })
  } finally {
    clearTimeout(timer)
  }
}
