import { initializeApp, cert } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { getAuth } from 'firebase-admin/auth'

const MODEL = 'openai/gpt-oss-20b'
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
const SYSTEM =
  'Ту маслиҳатчии шахсии барномаи «Интизоми Мақсаднок» ҳастӣ. ' +
  'Танҳо бо забони тоҷикӣ (кирилликӣ), кӯтоҳ, дӯстона ва амалӣ ҷавоб деҳ. ' +
  'Ба мавзӯъҳои динӣ дохил нашав; ба вақт, таҳсил, саломатӣ ва одатҳо тамаркуз кун.'

// Firebase Admin ni bir marta ishga tushirish
let app, db, auth
try {
  app = initializeApp({
    projectId: process.env.FB_PROJECT_ID,
    credential: cert({
      projectId: process.env.FB_PROJECT_ID,
      clientEmail: process.env.FB_CLIENT_EMAIL,
      privateKey: process.env.FB_PRIVATE_KEY.replace(/\\n/g, '\n'),
    }),
  })
  db = getFirestore(app)
  auth = getAuth(app)
} catch (e) {
  console.error('Firebase Admin init failed:', e.message)
}

const PLANS = {
  free: { aiN: 5, aiPeriod: 'day' },
  premium: { aiN: 100, aiPeriod: 'day' },
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')

  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const key = process.env.GROQ_API_KEY
  if (!key) return res.status(500).json({ error: 'GROQ_API_KEY is not set' })

  // 1. Authorization header'dan token olish
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token required' })
  }
  const token = authHeader.split('Bearer ')[1]

  // 2. Token'ni tekshirish
  let uid
  try {
    const decoded = await auth.verifyIdToken(token)
    uid = decoded.uid
  } catch (e) {
    console.error('Token verification failed:', e.message)
    return res.status(401).json({ error: 'Invalid token' })
  }

  // 3. Entitlement'ni o'qish
  let plan = 'free'
  try {
    const entDoc = await db.doc(`entitlements/${uid}`).get()
    if (entDoc.exists) {
      const ent = entDoc.data()
      if (ent.plan === 'premium' && (!ent.expiresAt || ent.expiresAt > Date.now())) {
        plan = 'premium'
      }
    }
  } catch (e) {
    console.error('Entitlement read failed:', e.message)
  }

  const limit = PLANS[plan].aiN

  // 4. Bugungi hisoblagich kaliti
  const today = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4)
    .toISOString().slice(0, 10)
  const usageRef = db.doc(`usage/${uid}/daily/${today}`)

  // 5. Transaction bilan hisoblash
  let currentCount = 0
  try {
    await db.runTransaction(async (t) => {
      const snap = await t.get(usageRef)
      currentCount = snap.exists ? (snap.data().count || 0) : 0
      if (currentCount >= limit) {
        throw new Error('LIMIT_EXCEEDED')
      }
      t.set(usageRef, { count: currentCount + 1 }, { merge: true })
    })
  } catch (e) {
    if (e.message === 'LIMIT_EXCEEDED') {
      return res.status(429).json({
        error: `Limit reached (${limit}/day)`,
        limit,
        used: currentCount,
        plan,
      })
    }
    console.error('Transaction failed:', e.message)
  }

  // 6. Groq'ga so'rov yuborish
  let data = req.body
  if (typeof data === 'string') {
    try { data = JSON.parse(data) } catch { return res.status(400).json({ error: 'Invalid JSON' }) }
  }
  const text = String(data?.text ?? '').trim().slice(0, 500)
  const ctx = String(data?.ctx ?? '').trim().slice(0, 400)
  if (!text) return res.status(400).json({ error: 'text is required' })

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
    return res.status(200).json({ answer, plan, limit, used: currentCount + 1 })
  } catch (e) {
    console.error('AI failed:', e?.message || e)
    return res.status(500).json({ error: e?.name === 'AbortError' ? 'Groq timeout' : 'Internal error' })
  } finally { clearTimeout(timer) }
}
