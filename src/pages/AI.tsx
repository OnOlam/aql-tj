import {useState, useRef, useEffect} from 'react'; 
import {Send, Lock} from 'lucide-react'
import {useS} from '../store'; 
import {tg} from '../i18n/tg'; 
import {Head} from '../ui'; 
import {today, addDays} from '../lib/util'
import {getIdToken} from '../services/cloud'
import {remaining, incrementUsage, limitOf} from '../lib/plan'

function report(s:any, days:number) {
  const ds = [...Array(days)].map((_,i) => addDays(today(), -i))
  const done = s.tasks.filter((x:any) => ds.includes(x.doneAt)).length
  const left = s.tasks.filter((x:any) => !x.done).length
  const late = s.tasks.filter((x:any) => !x.done && x.due && x.due < today()).length
  const w = ds.reduce((n:number, d:string) => n + (s.water[d] || 0), 0)
  const due = s.knowledge.filter((k:any) => k.nextReview <= today()).length
  const sl = s.sleep.filter((x:any) => ds.includes(x.date))
  const av = sl.length ? (sl.reduce((n:number, x:any) => n + x.min, 0) / sl.length / 60).toFixed(1) : null
  const r: string[] = []
  
  r.push(`${days === 1 ? 'Имрӯз' : 'Дар ' + days + ' рӯз'}: ${done} вазифа иҷро шуд, ${left} боқӣ мондааст.`)
  if (late) r.push(`Вазифаҳои гузашта: ${late}. Аввал онҳоро ба охир расонед.`)
  if (due) r.push(`Барои такрор ${due} навиштаи Дониш омода аст.`)
  r.push(`Об: ${w} стакан${w < s.waterGoal * days ? '. Каме бештар нӯшед.' : '. Аъло!'}`)
  if (av) r.push(`Хоби миёна: ${av} соат${+av < s.sleepGoal ? '. Барои ҳадафи ' + s.sleepGoal + ' соат барвақттар бихобед.' : '.'}`)
  if (s.streak >= 3) r.push(`Пайгирӣ: ${s.streak} рӯз. Давом диҳед!`)
  return r.join('\n')
}

const AI_URL = import.meta.env.VITE_AI_URL as string | undefined

export default function AI() {
  const s = useS()
  const isGuest = s.user?.guest
  const limit = limitOf('ai')
  
  // ✅ 1-ТУЗАТИШ: used ни бошидаёқ тўғри ҳисоблаб оламиз
  const [used, setUsed] = useState(() => Math.max(0, limit - remaining('ai')))
  
  const [m, setM] = useState<any[]>([{r: 'a', t: 'Салом! Ман маслиҳатчии шумо ҳастам.\n' + report(s, 1)}])
  const [q, setQ] = useState('')
  const [busy, setB] = useState(false)
  const end = useRef<HTMLDivElement>(null)

  useEffect(() => {
    end.current?.scrollIntoView({behavior: 'smooth'})
  }, [m])

  const ask = async (text: string, local?: string) => {
    if (!text.trim()) return
    if (isGuest) return
    
    const rem = remaining('ai')
    if (!local && rem <= 0) {
      setM(x => [...x, {r: 'a', t: `Шумо имрӯз ҳадди ройгонро (${limit} савол) тамом кардед. Тарифро навсозӣ кунед.`}])
      return
    }

    setQ('')
    setM(x => [...x, {r: 'u', t: text}])
    setB(true)
    let ans = local || report(s, 1)

    if (!local && AI_URL && navigator.onLine) {
      try {
        const ctx = `Вазифа:${s.tasks.filter((x:any)=>!x.done).length}, иҷрошуда:${s.tasks.filter((x:any)=>x.done).length}, дониш:${s.knowledge.length}, об:${s.water[today()]||0}, пайгирӣ:${s.streak}, XP:${s.xp}`
        const token = await getIdToken()
        const r = await fetch(AI_URL, {
          method: 'POST',
          headers: {'Content-Type': 'application/json', 'Authorization': `Bearer ${token}`},
          body: JSON.stringify({text, ctx})
        })
        const j = await r.json()
        
        if (r.status === 429) {
          // ✅ 2-ТУЗАТИШ: Сервер блоклаганда, у берган рақамни тўғридан-тўғри қўямиз
          setUsed(j.used !== undefined ? j.used : limit)
          setM(x => [...x, {r: 'a', t: `Шумо имрӯз ҳадди ройгонро (${j.limit || limit} савол) тамом кардед. Тарифро навсозӣ кунед.`}])
        } else if (j.error) {
          setM(x => [...x, {r: 'a', t: j.error}])
        } else if (j.answer) {
          ans = j.answer
          incrementUsage('ai') // Локал ҳисоблагични оширамиз
          // ✅ 3-ТУЗАТИШ: Жавоб келганда used ни янгилаймиз
          setUsed(j.used !== undefined ? j.used : Math.max(0, limit - remaining('ai')))
        } else {
          setM(x => [...x, {r: 'a', t: 'Ҷавоб холи омад. Дубора кӯшиш кунед.'}])
        }
      } catch (e) {
        setM(x => [...x, {r: 'a', t: 'Хатогӣ: ' + (e as Error).message}])
      }
    }

    setM(x => [...x, {r: 'a', t: ans}])
    setB(false)
  }

  if (isGuest) {
    return (
      <div className="page" style={{maxWidth: 760}}>
        <Head t={tg.ai} sub="Баста шудааст"/>
        <div style={{textAlign: 'center', padding: '40px 20px'}}>
          <div style={{width: 80, height: 80, margin: '0 auto 20px', borderRadius: '50%', background: '#ffffff14', display: 'grid', placeItems: 'center'}}>
            <Lock size={36} color="#f2b84b"/>
          </div>
          <h2 style={{fontSize: 22, margin: '0 0 10px'}}>AI Маслиҳатчӣ — танҳо барои ворид шудагон</h2>
          <p style={{opacity: .8, margin: '0 0 20px'}}>Имкониятҳои пурраи AI барои фойдаланувчиёни ворид шуда дастрас аст.</p>
          <button className="btn warm lg press" onClick={() => useS.getState().patch({user: null})}>Ворид шавед ё сабти ном кунед</button>
        </div>
      </div>
    )
  }

  return (
    <div className="page" style={{maxWidth: 760}}>
      <Head t={tg.ai} sub={AI_URL ? 'Ҳолати онлайн' : 'Ҳолати оффлайн (қоидавӣ)'}/>
      <div style={{textAlign: 'center', margin: '-8px 0 12px', fontSize: 13, opacity: .75}}>
        Имрӯз: <b style={{color: used < limit ? '#2fd1a8' : '#ee6a58'}}>{used}</b> / {limit} савол
      </div>
      <div className="row scr" style={{marginBottom: 14}}>
        <button className="chip press" onClick={() => ask('Ҳисоботи рӯз', report(s, 1))}>Ҳисоботи рӯз</button>
        <button className="chip press" onClick={() => ask('Ҳисоботи ҳафта', report(s, 7))}>Ҳисоботи ҳафта</button>
      </div>
      <div>
        {m.map((b, i) => <div key={i} className={'bub ' + b.r}>{b.t}</div>)}
        {busy && <div className="bub a">…</div>}
        <div ref={end}/>
      </div>
      <div className="row" style={{position: 'sticky', bottom: 0, paddingTop: 8}}>
        <input 
          style={{margin: 0}} 
          placeholder={used < limit ? "Савол диҳед…" : "Лимит тамом шуд"} 
          value={q} 
          onChange={e => setQ(e.target.value)} 
          onKeyDown={e => e.key === 'Enter' && ask(q)} 
          disabled={busy || used >= limit}
        />
        <button className="btn warm press" aria-label="Фиристодан" onClick={() => ask(q)} disabled={busy || used >= limit}>
          <Send size={18}/>
        </button>
      </div>
    </div>
  )
}
