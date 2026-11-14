import {useState} from 'react'; import {Plus,Brain,Trash2,Download,Upload} from 'lucide-react'
import {useS} from '../store'; import {tg} from '../i18n/tg'; import {Sheet,Empty,Head} from '../ui'; import {today} from '../lib/util'; import {burst} from '../lib/fx'; import {saveAql,readAql} from '../lib/aql'
export default function Know({form}:any){const s=useS();const t=today();const [rev,setRev]=useState<any>(null);const [show,setShow]=useState(false);const [q,setQ]=useState('');const [tag,setTag]=useState('')
const due=s.knowledge.filter((k:any)=>k.nextReview<=t),tags=[...new Set(s.knowledge.map((k:any)=>k.tag).filter(Boolean))] as string[]
const list=s.knowledge.filter((k:any)=>(!tag||k.tag===tag)&&(k.title+k.text+(k.field||'')+(k.tag||'')).toLowerCase().includes(q.toLowerCase()))
const [msg,setMsg]=useState('')
const exp=()=>saveAql('donish.aql','knowledge',{knowledge:s.knowledge})
const imp=(f:File)=>readAql(f).then(r=>{if(r.kind==='knowledge'||r.kind==='full'){setMsg(s.merge({knowledge:r.data.knowledge})+' навишта илова шуд')}else setMsg('Файл мувофиқ нест')}).catch(()=>setMsg('Файл хонда нашуд'))
const nextR=(id:string)=>{const rest=due.filter((k:any)=>k.id!==id);setRev(rest[0]||null);setShow(false);if(!rest.length)burst()}
return(<div className="page"><Head t={tg.know} sub="Ёддошти дуюми шумо" act={<button className="btn warm press" onClick={()=>form('know')}><Plus size={18}/>{tg.add}</button>}/>
{due.length>0&&<button className="card press" style={{width:'100%',background:'linear-gradient(135deg,var(--apri),var(--rose))',color:'#2a0b00',textAlign:'start',fontWeight:700,fontSize:18,border:0,cursor:'pointer',marginBottom:14}} onClick={()=>{setRev(due[0]);setShow(false)}}>Имрӯз бояд такрор шавад: {due.length}</button>}
<input placeholder="Ман чиро медонам?" value={q} onChange={e=>setQ(e.target.value)}/>
{tags.length>0&&<div className="row scr" style={{marginBottom:14}}><button className={'chip '+(!tag?'on':'')} onClick={()=>setTag('')}>{tg.all}</button>{tags.map(g=><button key={g} className={'chip '+(tag===g?'on':'')} onClick={()=>setTag(g)}>#{g}</button>)}</div>}
{!list.length&&<Empty icon={Brain} text="Донишро нависед, мо вақти такрорро ҳисоб мекунем."/>}
<div className="bento three stg">{list.map((k:any)=><div key={k.id} className="card lift"><div className="row sp"><b>{k.title}</b><button className="ib" aria-label={tg.del} onClick={()=>s.del('knowledge',k.id)}><Trash2 size={18}/></button></div>
<p className="mu" style={{margin:'6px 0 12px'}}>{k.text}</p><div className="bar"><i style={{width:(k.step+1)/6*100+'%'}}/></div><div className="row sp sm mu" style={{marginTop:8}}><span>Қадам {k.step+1}/6</span><span>{k.nextReview<=t?'Имрӯз':k.nextReview}</span></div></div>)}</div>
<div className="row" style={{marginTop:18}}><button className="chip" onClick={exp}><Download size={14}/>Экспорт .aql</button><label className="chip"><Upload size={14}/>Импорт .aql<input type="file" accept=".aql" hidden onChange={e=>{e.target.files?.[0]&&imp(e.target.files[0]);e.target.value=''}}/></label>{msg&&<span className="badge g">{msg}</span>}</div>
{rev&&<Sheet title={rev.title} onClose={()=>setRev(null)}>{!show?<button className="btn block press" onClick={()=>setShow(true)}>Ҷавобро нишон диҳед</button>:<><p style={{fontSize:18}}>{rev.text}</p>
<div className="row">{[['easy','Осон','em'],['hard','Душвор',''],['forgot','Фаромӯш шуд','rose']].map(([g,l,c])=><button key={g} className={'btn press grow '+c} style={{padding:0}} onClick={()=>{s.reviewKnow(rev.id,g);nextR(rev.id)}}>{l}</button>)}</div></>}</Sheet>}</div>)}
