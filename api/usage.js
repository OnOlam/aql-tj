import { initializeApp, cert, getApps } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { getAuth } from 'firebase-admin/auth'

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

const todayKey = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10)

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Authorization')

  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })

  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token required' })
  }

  try {
    const decoded = await auth.verifyIdToken(authHeader.split('Bearer ')[1])
    const uid = decoded.uid

    let plan = 'free'
    const entDoc = await db.doc(`entitlements/${uid}`).get()
    if (entDoc.exists) {
      const ent = entDoc.data()
      if (ent.plan === 'premium' && (!ent.expiresAt || ent.expiresAt > Date.now())) {
        plan = 'premium'
      }
    }

    const snap = await db.doc(`usage/${uid}/daily/${todayKey()}`).get()
    const used = snap.exists ? (snap.data().count || 0) : 0

    return res.status(200).json({ used, limit: PLANS[plan].aiN, plan })
  } catch (e) {
    console.error('Usage API error:', e.message)
    return res.status(500).json({ error: 'Server error' })
  }
}
