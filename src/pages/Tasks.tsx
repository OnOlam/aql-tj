import {useState} from 'react'; import {Plus,Trash2,Star,Target,CheckCircle2,Circle,ListChecks} from 'lucide-react'
import {useS} from '../store'; import {tg} from '../i18n/tg'; import {Sheet,Seg,Empty,Head} from '../ui'; import {today} from '../lib/util'; import {burst,vib} from '../lib/fx'
export default function Tasks({form}:any){const s=useS();const t=today();const [f,setF]=useState('pending');const [cat,setCat]=useState('');const [q,setQ]=useState('');const [ask,setAsk]=useState<any>(null);const [det,setDet]=useState<any>(null)
const list=s.tasks.filter((x:any)=>(f==='all'||(f==='done')===x.done)&&(!cat||x.cat===cat)&&(x.title+(x.tags||'')).toLowerCase().includes(q.toLowerCase()))
return(<div className="page"><Head t={tg.tasks} sub={s.tasks.filter((x:any)=>!x.done).length+' '+tg.pending.toLowerCase()} act={<button className="btn warm press" onClick={()=>form('task')}><Plus size={18}/>{tg.add}</button>}/>
<input placeholder="Ҷустуҷӯ…" value={q} onChange={e=>setQ(e.target.value)}/><Seg v={f} set={setF} opts={[['pending',tg.pending],['done',tg.done],['all',tg.all]]}/>
<div className="row scr" style={{marginBottom:14}}><button className={'chip '+(!cat?'on':'')} onClick={()=>setCat('')}>{tg.all}</button>{tg.cats.map(c=><button key={c} className={'chip '+(cat===c?'on':'')} onClick={()=>setCat(c)}>{c}</button>)}</div>
{!list.length&&<Empty icon={ListChecks} text="Дар ин ҷо вазифа нест. Бо тугмаи + оғоз кунед."/>}
<div className="bento stg">{list.map((x:any)=><div key={x.id} className="card row lift">
<button className="ib press" style={{color:x.done?'var(--em)':'var(--mu)'}} aria-label={tg.done} onClick={e=>{s.toggleTask(x.id);if(!x.done){burst(e.clientX,e.clientY);vib(25)}}}>{x.done?<CheckCircle2/>:<Circle/>}</button>
<div className="grow" style={{cursor:'pointer',opacity:x.done?.55:1,textDecoration:x.done?'line-through':'none'}} onClick={()=>setDet(x)}>{x.important&&<Star size={14} color="var(--apri)" fill="var(--apri)"/>} {x.title}
<div className="row sm mu" style={{gap:8}}><span>{x.cat}</span>{x.due&&<span>{x.due}</span>}{!x.done&&x.due&&x.due<t&&<span className="badge r">Гузашта</span>}</div></div>
{!x.done&&<button className="ib" style={{color:s.focus===x.id?'var(--apri)':undefined}} aria-label="Фокус" onClick={()=>s.patch({focus:x.id})}><Target size={20}/></button>}
<button className="ib" aria-label={tg.del} onClick={()=>setAsk(x)}><Trash2 size={20}/></button></div>)}</div>
{det&&<Sheet title={det.title} onClose={()=>setDet(null)}><div className="row wrap" style={{marginBottom:12}}><span className="badge w">{det.cat}</span>{det.due&&<span className="badge">{det.due}</span>}{(det.tags||'').split(',').filter(Boolean).map((g:string)=><span key={g} className="badge g">#{g.trim()}</span>)}</div><p>{det.note||'Эзоҳ нест.'}</p></Sheet>}
{ask&&<Sheet title={tg.del+'?'} onClose={()=>setAsk(null)}><p>{ask.title}</p><div className="row"><button className="btn ghost press grow" onClick={()=>setAsk(null)}>{tg.cancel}</button><button className="btn rose press grow" onClick={()=>{s.del('tasks',ask.id);setAsk(null)}}>{tg.del}</button></div></Sheet>}</div>)}
