import {useState,useRef,useEffect} from 'react'; import {Send} from 'lucide-react'
import {useS} from '../store'; import {tg} from '../i18n/tg'; import {Head} from '../ui'; import {today,addDays} from '../lib/util'
function report(s:any,days:number){const ds=[...Array(days)].map((_,i)=>addDays(today(),-i)),done=s.tasks.filter((x:any)=>ds.includes(x.doneAt)).length,left=s.tasks.filter((x:any)=>!x.done).length,late=s.tasks.filter((x:any)=>!x.done&&x.due&&x.due<today()).length
const w=ds.reduce((n,d)=>n+(s.water[d]||0),0),due=s.knowledge.filter((k:any)=>k.nextReview<=today()).length,sl=s.sleep.filter((x:any)=>ds.includes(x.date)),av=sl.length?(sl.reduce((n:number,x:any)=>n+x.min,0)/sl.length/60).toFixed(1):null,r=[]
r.push(`${days===1?'Имрӯз':'Дар '+days+' рӯз'}: ${done} вазифа иҷро шуд, ${left} боқӣ мондааст.`);if(late)r.push(`Вазифаҳои гузашта: ${late}. Аввал онҳоро ба охир расонед.`);if(due)r.push(`Барои такрор ${due} навиштаи Дониш омода аст.`)
r.push(`Об: ${w} стакан${w<s.waterGoal*days?'. Каме бештар нӯшед.':'. Аъло!'}`);if(av)r.push(`Хоби миёна: ${av} соат${+av<s.sleepGoal?'. Барои ҳадафи '+s.sleepGoal+' соат барвақттар бихобед.':'.'}`);if(s.streak>=3)r.push(`Пайгирӣ: ${s.streak} рӯз. Давом диҳед!`);return r.join('\n')}
const AI_URL=import.meta.env.VITE_AI_URL as string|undefined
export default function AI(){const s=useS();const [m,setM]=useState<any[]>([{r:'a',t:'Салом! Ман маслиҳатчии шумо ҳастам.\n'+report(s,1)}]);const [q,setQ]=useState('');const [busy,setB]=useState(false);const end=useRef<HTMLDivElement>(null)
useEffect(()=>{end.current?.scrollIntoView({behavior:'smooth'})},[m])
const ask=async(text:string,local?:string)=>{if(!text.trim())return;setQ('');setM(x=>[...x,{r:'u',t:text}]);setB(true);let ans=local||report(s,1)
if(!local&&AI_URL&&navigator.onLine){try{const ctx=`Вазифа:${s.tasks.filter((x:any)=>!x.done).length}, иҷрошуда:${s.tasks.filter((x:any)=>x.done).length}, дониш:${s.knowledge.length}, об:${s.water[today()]||0}, пайгирӣ:${s.streak}, XP:${s.xp}`
const r=await fetch(AI_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,ctx})});const j=await r.json();ans=j.answer||ans}catch{}}
setM(x=>[...x,{r:'a',t:ans}]);setB(false)}
return(<div className="page" style={{maxWidth:760}}><Head t={tg.ai} sub={AI_URL?'Ҳолати онлайн':'Ҳолати оффлайн (қоидавӣ)'}/>
<div className="row scr" style={{marginBottom:14}}><button className="chip press" onClick={()=>ask('Ҳисоботи рӯз',report(s,1))}>Ҳисоботи рӯз</button><button className="chip press" onClick={()=>ask('Ҳисоботи ҳафта',report(s,7))}>Ҳисоботи ҳафта</button></div>
<div>{m.map((b,i)=><div key={i} className={'bub '+b.r}>{b.t}</div>)}{busy&&<div className="bub a">…</div>}<div ref={end}/></div>
<div className="row" style={{position:'sticky',bottom:0,paddingTop:8}}><input style={{margin:0}} placeholder="Савол диҳед" value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>e.key==='Enter'&&ask(q)}/><button className="btn warm press" aria-label="Фиристодан" onClick={()=>ask(q)}><Send size={18}/></button></div></div>)}
