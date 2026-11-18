import { initializeApp, cert, getApps } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { getAuth } from 'firebase-admin/auth'

const MODEL = 'openai/gpt-oss-20b'
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
const SYSTEM =
  'Ту маслиҳатчии шахсии барномаи «Интизоми Мақсаднок» ҳастӣ. ' +
  'Танҳо бо забони тоҷикӣ (кирилликӣ), кӯтоҳ, дӯстона ва амалӣ ҷавоб деҳ. ' +
  'Ба мавзӯъҳои динӣ дохил нашав; ба вақт, таҳсил, саломатӣ ва одатҳо тамаркуз кун.'

// 1. Firebase Admin инициализация (Vercel serverless муҳити учун муҳим)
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
  free: { aiN: 5, aiPeriod: 'day' },
  premium: { aiN: 100, aiPeriod: 'day' },
}

export default async function handler(req, res) {
  // Кэшни ўчириш ва CORS (хавфсизлик учун)
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate')
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')

  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') return res.status(405).json({ error: 'Усул рухсат этилмаган' })

  const key = process.env.GROQ_API_KEY
  if (!key) {
    console.error('GROQ_API_KEY топилмади')
    return res.status(500).json({ error: 'Сервер созламалари хато' })
  }

  // 2. Токенни текшириш
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Руҳсатнома токени талаб қилинади' })
  }
  const token = authHeader.split('Bearer ')[1]

  let uid
  try {
    const decoded = await auth.verifyIdToken(token)
    uid = decoded.uid
  } catch (e) {
    console.error('Токен текшириш хатоси:', e.message)
    return res.status(401).json({ error: 'Нотўғри ёки муддати ўтган токен' })
  }

  // 3. Тарифни аниқлаш (Entitlement)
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
    console.error('Тарифни ўқиш хатоси:', e.message)
    // Хато бўлса, хавфсизлик учун 'free' қолаверади
  }

  const limit = PLANS[plan].aiN
  const today = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10)
  const usageRef = db.doc(`usage/${uid}/daily/${today}`)

  // 4. Хавфсиз ҳисоблаш (Transaction) - Race condition олдини олади
  let currentCount = 0
  try {
    await db.runTransaction(async (t) => {
      const snap = await t.get(usageRef)
      currentCount = snap.exists ? (snap.data().count || 0) : 0
      
      if (currentCount >= limit) {
        throw new Error('LIMIT_EXCEEDED')
      }
      // lastUsed қўшилди (аналитика учун фойдали)
      t.set(usageRef, { count: currentCount + 1, plan, lastUsed: Date.now() }, { merge: true })
    })
  } catch (e) {
    if (e.message === 'LIMIT_EXCEEDED') {
      return res.status(429).json({ 
        error: `Лимит тамом бўлди (${currentCount}/${limit})`, 
        limit, 
        used: currentCount 
      })
    }
    console.error('Транзакция хатоси:', e.message)
    return res.status(500).json({ error: 'Серверда кутилмаган хато' })
  }

  // 5. Сўровни тайёрлаш
  let data = req.body
  if (typeof data === 'string') {
    try { data = JSON.parse(data) } catch { return res.status(400).json({ error: 'Нотўғри JSON формат' }) }
  }
  
  const text = String(data?.text ?? '').trim().slice(0, 500)
  const ctx = String(data?.ctx ?? '').trim().slice(0, 400)
  
  if (!text) return res.status(400).json({ error: 'Матн талаб қилинади' })

  // 6. Groq API га сўров юбориш
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), 8500) // 8.5 сония тайм-аут
  
  try {
    const r = await fetch(GROQ_URL, {
      method: 'POST',
      signal: ctl.signal,
      headers: { 
        'Content-Type': 'application/json', 
        'Authorization': `Bearer ${key}` 
      },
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
      console.error(`Groq API хатоси [${r.status}]:`, raw.slice(0, 300))
      return res.status(500).json({ error: `AI хизматида хато (${r.status})` })
    }
    
    let j
    try { 
      j = JSON.parse(raw) 
    } catch { 
      console.error('Groq JSON парсинг хатоси:', raw.slice(0, 300))
      return res.status(500).json({ error: 'AI жавобини ўқиш хатоси' }) 
    }
    
    const answer = j?.choices?.[0]?.message?.content?.trim()
    if (!answer) {
      console.error('Groq бўш жавоб қайтарди:', j)
      return res.status(500).json({ error: 'AI бўш жавоб қайтарди' })
    }
    
    // Муваффақиятли жавоб
    return res.status(200).json({ 
      answer, 
      limit, 
      used: currentCount + 1,
      plan
    })
    
  } catch (e) {
    console.error('AI сўрови хатоси:', e?.message || e)
    return res.status(500).json({ 
      error: e?.name === 'AbortError' ? 'AI жавоб бериш вақти тугади' : 'Ички сервер хатоси' 
    })
  } finally { 
    clearTimeout(timer) 
  }
}
