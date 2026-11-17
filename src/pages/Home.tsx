import {Droplets,Flame,Sparkles,Brain,Check,StickyNote,CalendarDays,Timer,HeartPulse,BookOpen,Wallet,Users,GraduationCap,Target} from 'lucide-react'
import {useState,useEffect} from 'react'
import Install from './Install'; import {useS} from '../store'; import {tg} from '../i18n/tg'; import {Ring,Count,Scenic} from '../ui'; import {today,levelOf} from '../lib/util'; import {burst} from '../lib/fx'
import {loadGov} from '../services/cloud'

export const TOOLS=[['notes',tg.notes,StickyNote],['calendar','Тақвим',CalendarDays],['timer','Таймер',Timer],['trackers','Пайгирҳо',HeartPulse],['library','Китоб ва аудио',BookOpen],['fin',tg.fin,Wallet],['people','Одамон',Users],['methods','Усулҳо',GraduationCap]] as any[]

export default function Home({go}:any){
  const s=useS(),t=today(),h=new Date().getHours()
  const hi=h<5?'Шаб ба хайр':h<12?'Субҳ ба хайр':h<18?'Рӯз ба хайр':'Шом ба хайр'
  const done=s.tasks.filter((x:any)=>x.doneAt===t).length,todo=s.tasks.filter((x:any)=>!x.done),total=done+todo.length
  const focus=s.tasks.find((x:any)=>x.id===s.focus&&!x.done)||todo[0],due=s.knowledge.filter((k:any)=>k.nextReview<=t).length,q=tg.quotes[new Date().getDate()%tg.quotes.length]
  const st=[[Droplets,tg.water,s.water[t]||0,'var(--lapis)'],[Flame,tg.streak,s.streak,'var(--rose)'],[Sparkles,'XP',s.xp,'var(--apri)'],[Brain,'Такрор',due,'var(--em)']] as any[]

  // ✅ HAQIQIY STATISTIKA — Firestore'dan
  const [stats,setStats]=useState({users:0,active:0,cities:{}} as any)
  useEffect(()=>{loadGov().then(setStats).catch(()=>{})},[])
  const topCities=Object.entries(stats.cities||{}).sort((a:any,b:any)=>b[1]-a[1]).slice(0,2)
  const fmt=(n:number)=>n>=1000?`${Math.floor(n/1000)} ${String(n%1000).padStart(3,'0')}`:String(n)

  return(<div className="page"><div className="bento three two-m stg">
  <section className="card hero span2 full" onPointerMove={e=>e.currentTarget.style.setProperty('--px',String(e.clientX/innerWidth-.5))}><Scenic i={0}/>
  <div style={{position:'relative'}}><div className="mu">{hi}, {s.user.name}</div><h1 style={{margin:'6px 0 4px',maxWidth:'60%'}}>{tg.goalToday}</h1><div className="mu">{tg.level}: {tg.levels[levelOf(s.xp)]}</div>
  <button className="btn warm press" style={{marginTop:14}} onClick={()=>go('tasks')}><Target size={18}/>{tg.add}</button></div><div className="sun"><Ring v={total?done/total:0} size={112} label={done+'/'+total}/></div></section>
  <Install/><section className="card full"><div className="tiles" style={{gridTemplateColumns:'repeat(4,1fr)'}}>{TOOLS.map(([k,l,I]:any)=><button key={k} className="tile" onClick={()=>go(k)}><b><I size={22}/></b>{l}</button>)}</div></section>
  {st.map(([I,l,v,c]:any)=><button key={l} className="card lift press" style={{textAlign:'start',color:'inherit',cursor:'pointer'}} onClick={l===tg.water?s.addWater:l==='Такрор'?()=>go('know'):undefined}><I size={22} color={c}/><div style={{fontSize:34,fontWeight:800,fontFamily:'var(--serif)'}}><Count n={v}/></div><div className="mu">{l}</div></button>)}
  <section className="card span2 full"><div className="row sp"><h3>{tg.tasks}</h3><button className="chip" onClick={()=>go('tasks')}>{tg.all}</button></div>
  {!todo.length&&<p className="mu">Ҳама иҷро шуд. Вазифаи нав илова кунед.</p>}{todo.slice(0,3).map((x:any)=><div key={x.id} className="row press" style={{padding:'12px 0',borderTop:'1px solid var(--ln)',cursor:'pointer'}} onClick={e=>{s.toggleTask(x.id);burst(e.clientX,e.clientY)}}><Check size={18} color="var(--em)"/>{x.title}</div>)}</section>
  <section className="card full"><p style={{margin:0,fontFamily:'var(--serif)',fontSize:20,lineHeight:1.4}}>«{q[0]}»</p><p className="mu" style={{margin:'10px 0 0'}}>{q[1]}</p></section>
  <section className="card lift span2 full" style={{cursor:'pointer'}} onClick={()=>go('stats')}>
    <div className="row sp">
      <div>
        <div className="mu sm">Истифодабарандагони фаъол (30 рӯз)</div>
        <div style={{fontSize:28,fontFamily:'var(--serif)',fontWeight:700}}>{fmt(stats.active||0)} фаъол</div>
      </div>
      <div className="row">
        {topCities.length?topCities.map(([city,count]:any)=>(
          <span key={city} className="badge g">{city} {fmt(count)}</span>
        )):<span className="badge g">Душанбе 0</span>}
      </div>
    </div>
  </section>
  </div></div>)}
