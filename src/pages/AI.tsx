import { useState, useRef, useEffect } from 'react'
import { useS } from '../store'
import { getIdToken } from '../lib/util'

type Message = { role: 'user' | 'ai'; text: string }

const FREE_DAILY_LIMIT = 5

export default function AI() {
  const s = useS()
  const isGuest = !s.user

  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)

  // Куник ишлатилган саволлар сони (localStorage'дан)
  const [used, setUsed] = useState(() => {
    const key = `ai_used_${new Date().toISOString().slice(0, 10)}`
    return Number(localStorage.getItem(key) || 0)
  })

  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // ✅ Энг муҳим таъриф — энди "is not defined" бўлмайди
  const incrementUsage = () => {
    const key = `ai_used_${new Date().toISOString().slice(0, 10)}`
    const next = used + 1
    setUsed(next)
    localStorage.setItem(key, String(next))
  }

  const remaining = isGuest ? FREE_DAILY_LIMIT - used : Infinity

  const ask = async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed) return
    if (isGuest && remaining <= 0) return

    setMessages(prev => [...prev, { role: 'user', text: trimmed }])
    setInput('')
    setBusy(true)

    try {
      const token = await getIdToken()
      const r = await fetch('/api/ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text: trimmed, ctx: '' }),
      })
      const j = await r.json()
      const answer = j.answer ?? 'Хатогӣ юз берди.'
      setMessages(prev => [...prev, { role: 'ai', text: answer }])
      if (isGuest) incrementUsage()
    } catch {
      setMessages(prev => [...prev, { role: 'ai', text: 'Серверга боғланиб бўлмади.' }])
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="ai-chat">
      <div className="ai-messages">
        {messages.map((m, i) => (
          <div key={i} className={m.role === 'user' ? 'msg-user' : 'msg-ai'}>
            {m.text}
          </div>
        ))}
        {busy && <div className="msg-ai">Кўймоқда...</div>}
        <div ref={endRef} />
      </div>

      {isGuest && remaining <= 0 && (
        <div className="upgrade-banner">
          Бугунги чеклов тугади. Премиумга ўтинг.
        </div>
      )}

      <form
        className="ai-input"
        onSubmit={e => {
          e.preventDefault()
          ask(input)
        }}
      >
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Хабар ёзинг..."
          disabled={busy || (isGuest && remaining <= 0)}
        />
        <button type="submit" disabled={busy || (isGuest && remaining <= 0)}>
          Жўнат
        </button>
      </form>
    </div>
  )
}
