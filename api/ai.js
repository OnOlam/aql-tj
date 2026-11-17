const MODEL = 'openai/gpt-oss-20b'
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
const SYSTEM =
  'Ту маслиҳатчии шахсии барномаи «Интизоми Мақсаднок» ҳастӣ. ' +
  'Танҳо бо забони тоҷикӣ (кирилликӣ), кӯтоҳ, дӯстона ва амалӣ ҷавоб деҳ. ' +
  'Ба мавзӯъҳои динӣ дохил нашав; ба вақт, таҳсил, саломатӣ ва одатҳо тамаркуз кун.'

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')

  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const key = process.env.GROQ_API_KEY
  if (!key) return res.status(500).json({ error: 'GROQ_API_KEY is not set' })

  // Token tekshirish (oddiy)
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token required' })
  }

  // Request body
  let data = req.body
  if (typeof data === 'string') {
    try { data = JSON.parse(data) } catch { return res.status(400).json({ error: 'Invalid JSON' }) }
  }
  const text = String(data?.text ?? '').trim().slice(0, 500)
  const ctx = String(data?.ctx ?? '').trim().slice(0, 400)
  if (!text) return res.status(400).json({ error: 'text is required' })

  // Groq'ga so'rov
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), 8500)
  try {
    const r = await fetch(GROQ_URL, {
      method: 'POST',
      signal: ctl.signal,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.7,
        max_tokens: 400,
        messages: [
          { role: 'system', content: ctx ? `${SYSTEM}\nКонтексти корбар: ${ctx}` : SYSTEM },
          { role: 'user', content: text }
        ]
      })
    })
    const raw = await r.text()
    if (!r.ok) {
      console.error('Groq error', r.status, raw.slice(0, 300))
      return res.status(500).json({ error: `Groq ${r.status}`, status: r.status })
    }
    let j
    try { j = JSON.parse(raw) } catch { return res.status(500).json({ error: 'Groq non-JSON' }) }
    const answer = j?.choices?.[0]?.message?.content?.trim()
    if (!answer) return res.status(500).json({ error: 'Empty answer' })
    return res.status(200).json({ answer })
  } catch (e) {
    console.error('AI failed:', e?.message || e)
    return res.status(500).json({ error: e?.name === 'AbortError' ? 'Groq timeout' : 'Internal error' })
  } finally { clearTimeout(timer) }
}
