import {useState} from 'react'; import {Trash2,StickyNote,Plus} from 'lucide-react'
import {useS} from '../store'; import {tg} from '../i18n/tg'; import {Empty,Head} from '../ui'
export default function Notes({form}:any){const s=useS();const [q,setQ]=useState('');const [tag,setTag]=useState('')
const tags=[...new Set(s.notes.map((n:any)=>n.tag).filter(Boolean))] as string[];const list=s.notes.filter((n:any)=>(!tag||n.tag===tag)&&n.text.toLowerCase().includes(q.toLowerCase()))
return(<div className="page"><Head t={tg.notes} sub="Бе рамз, ҳамеша кушода" act={<button className="btn warm press" onClick={()=>form('note')}><Plus size={18}/>{tg.add}</button>}/>
<input placeholder="Ҷустуҷӯ…" value={q} onChange={e=>setQ(e.target.value)}/>{tags.length>0&&<div className="row scr" style={{marginBottom:14}}><button className={'chip '+(!tag?'on':'')} onClick={()=>setTag('')}>{tg.all}</button>{tags.map(g=><button key={g} className={'chip '+(tag===g?'on':'')} onClick={()=>setTag(g)}>#{g}</button>)}</div>}
{!list.length&&<Empty icon={StickyNote} text="Фикрҳоятонро дар ин ҷо нигоҳ доред."/>}
<div className="bento three stg">{list.map((n:any)=><div key={n.id} className="card lift"><div style={{whiteSpace:'pre-wrap'}}>{n.text}</div><div className="row sp sm mu" style={{marginTop:12}}><span>{n.date}{n.tag&&' · #'+n.tag}</span><button className="ib" aria-label={tg.del} onClick={()=>s.del('notes',n.id)}><Trash2 size={16}/></button></div></div>)}</div></div>)}
