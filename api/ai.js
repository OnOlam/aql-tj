import { initializeApp, cert, getApps } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { getAuth } from 'firebase-admin/auth'

const MODEL = 'openai/gpt-oss-20b'
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
const SYSTEM =
  'Ту маслиҳатчии шахсии барномаи «Интизоми Мақсаднок» ҳастӣ. ' +
  'Танҳо бо забони тоҷикӣ (кирилликӣ), кӯтоҳ, дӯстона ва амалӣ ҷавоб деҳ. ' +
  'Ба мавзӯъҳои динӣ дохил нашав; ба вақт, таҳсил, саломатӣ ва одатҳо тамаркуз кун.'

if (!getApps().length) {
  initializeApp({
    projectId: process.env.FB_PROJECT_ID,
    credential: cert({
      projectId: process.env.FB_PROJECT_ID,
      clientEmail: process.env.FB_CLIENT_EMAIL,
      privateKey: process.env.FB_PRIVATE_KEY.replace(/\\n/g, '\n'),
    }),
  })
}
const db = getFirestore()
const auth = getAuth()

const PLANS = {
  free: { aiN: 5 },
  premium: { aiN: 100 },
}

// Ёрдамчи: uid ва plan'ni аниқлаш (GET ва POST иккаласида керак)
async function resolveUser(req) {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null
  try {
    const decoded = await auth.verifyIdToken(authHeader.split('Bearer ')[1])
    const uid = decoded.uid
    let plan = 'free'
    const entDoc = await db.doc(`entitlements/${uid}`).get()
    if (entDoc.exists) {
      const ent = entDoc.data()
      if (ent.plan === 'premium' && (!ent.expiresAt || ent.expiresAt > Date.now())) plan = 'premium'
    }
    return { uid, plan }
  } catch {
    return null
  }
}

const todayKey = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10)

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate')
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')

  if (req.method === 'OPTIONS') return res.status(200).end()

  // ════════════════════════════════════════════
  // GET — карточка учун фақат ҲИСОБЛАГИЧни қайтаради
  // ════════════════════════════════════════════
  if (req.method === 'GET') {
    const user = await resolveUser(req)
    if (!user) return res.status(401).json({ error: 'Токен талаб қилинади' })
    const snap = await db.doc(`usage/${user.uid}/daily/${todayKey()}`).get()
    const used = snap.exists ? (snap.data().count || 0) : 0
    return res.status(200).json({ used, limit: PLANS[user.plan].aiN, plan: user.plan })
  }

  // ════════════════════════════════════════════
  // POST — савол + жавоб (тўлиқ ҳимоя)
  // ════════════════════════════════════════════
  if (req.method !== 'POST') return res.status(405).json({ error: 'Усул рухсат этилмаган' })

  const key = process.env.GROQ_API_KEY
  if (!key) return res.status(500).json({ error: 'Сервер созламалари хато' })

  const user = await resolveUser(req)
  if (!user) return res.status(401).json({ error: 'Нотўғри токен' })
  const { uid, plan } = user

  const limit = PLANS[plan].aiN
  const usageRef = db.doc(`usage/${uid}/daily/${todayKey()}`)

  let currentCount = 0
  try {
    await db.runTransaction(async (t) => {
      const snap = await t.get(usageRef)
      currentCount = snap.exists ? (snap.data().count || 0) : 0
      if (currentCount >= limit) throw new Error('LIMIT_EXCEEDED')
      t.set(usageRef, { count: currentCount + 1, plan, lastUsed: Date.now() }, { merge: true })
    })
  } catch (e) {
    if (e.message === 'LIMIT_EXCEEDED') {
      return res.status(429).json({ error: `Лимит тамом бўлди (${currentCount}/${limit})`, limit, used: currentCount })
    }
    console.error('Транзакция хатоси:', e.message)
    return res.status(500).json({ error: 'Серверда кутилмаган хато' })
  }

  let data = req.body
  if (typeof data === 'string') {
    try { data = JSON.parse(data) } catch { return res.status(400).json({ error: 'Нотўғри JSON' }) }
  }
  const text = String(data?.text ?? '').trim().slice(0, 500)
  const ctx = String(data?.ctx ?? '').trim().slice(0, 400)
  if (!text) return res.status(400).json({ error: 'Матн талаб қилинади' })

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
          { role: 'system', content: ctx ? `${SYSTEM}\n\nКонтекст: ${ctx}` : SYSTEM },
          { role: 'user', content: text }
        ]
      })
    })
    const raw = await r.text()
    if (!r.ok) {
      console.error(`Groq [${r.status}]:`, raw.slice(0, 300))
      return res.status(500).json({ error: `AI хизматида хато (${r.status})` })
    }
    let j
    try { j = JSON.parse(raw) } catch { return res.status(500).json({ error: 'AI жавобини ўқиш хатоси' }) }
    const answer = j?.choices?.[0]?.message?.content?.trim()
    if (!answer) return res.status(500).json({ error: 'AI бўш жавоб қайтарди' })
    return res.status(200).json({ answer, limit, used: currentCount + 1, plan })
  } catch (e) {
    return res.status(500).json({ error: e?.name === 'AbortError' ? 'AI жавоб бериш вақти тугади' : 'Ички сервер хатоси' })
  } finally { clearTimeout(timer) }
}
