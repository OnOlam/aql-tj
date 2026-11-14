import {useState} from 'react'; import {Star} from 'lucide-react'
import {useS} from './store'; import {tg} from './i18n/tg'; import {Sheet,Inp,Area} from './ui'; import {today} from './lib/util'
const Sel=({v,set,list}:any)=><select value={v} onChange={e=>set(e.target.value)}>{list.map((c:string)=><option key={c}>{c}</option>)}</select>
export function TaskForm({onClose}:any){const add=useS((s:any)=>s.add);const [d,setD]=useState<any>({title:'',cat:tg.cats[0],due:today(),tags:'',note:'',important:false})
const p=(k:string)=>(e:any)=>setD({...d,[k]:e.target.value})
return(<Sheet title={tg.add+': '+tg.tasks} onClose={onClose}><Inp label="Ном" autoFocus maxLength={120} value={d.title} onChange={p('title')}/><Sel v={d.cat} set={(v:string)=>setD({...d,cat:v})} list={tg.cats}/>
<Inp label="Мӯҳлат" up type="date" value={d.due} onChange={p('due')}/><Inp label="Теғҳо (бо вергул)" maxLength={60} value={d.tags} onChange={p('tags')}/><Area label="Эзоҳ" maxLength={500} value={d.note} onChange={p('note')}/>
<button className={'chip press '+(d.important?'on':'')} style={{marginBottom:16}} onClick={()=>setD({...d,important:!d.important})}><Star size={16}/>{tg.important}</button>
<button className="btn block press" disabled={!d.title.trim()} onClick={()=>{add('tasks',{...d,title:d.title.trim(),done:false});onClose()}}>{tg.save}</button></Sheet>)}
export function KnowForm({onClose}:any){const add=useS((s:any)=>s.addKnow);const [d,setD]=useState<any>({title:'',text:'',field:'',source:'',tag:''});const p=(k:string)=>(e:any)=>setD({...d,[k]:e.target.value})
return(<Sheet title={tg.add+': '+tg.know} onClose={onClose}><Inp label="Ном" autoFocus maxLength={120} value={d.title} onChange={p('title')}/><Area label="Матн" maxLength={2000} value={d.text} onChange={p('text')}/>
<Inp label="Соҳа" maxLength={40} value={d.field} onChange={p('field')}/><Inp label="Манбаъ" maxLength={100} value={d.source} onChange={p('source')}/><Inp label="Теғ" maxLength={30} value={d.tag} onChange={p('tag')}/>
<button className="btn block press" disabled={!d.title.trim()} onClick={()=>{add({...d,title:d.title.trim()});onClose()}}>{tg.save}</button></Sheet>)}
export function NoteForm({onClose}:any){const add=useS((s:any)=>s.add);const [text,setT]=useState('');const [tag,setG]=useState('')
return(<Sheet title={tg.add+': '+tg.notes} onClose={onClose}><Area label="Нависед…" autoFocus maxLength={3000} value={text} onChange={(e:any)=>setT(e.target.value)}/><Inp label="Теғ" maxLength={30} value={tag} onChange={(e:any)=>setG(e.target.value)}/>
<button className="btn block press" disabled={!text.trim()} onClick={()=>{add('notes',{text:text.trim(),tag},3);onClose()}}>{tg.save}</button></Sheet>)}
export function FinForm({onClose}:any){const add=useS((s:any)=>s.add);const [d,setD]=useState<any>({kind:'out',sum:'',cat:tg.cats[3],note:''})
return(<Sheet title={tg.add+': '+tg.fin} onClose={onClose}><div className="row" style={{marginBottom:14}}>{[['out',tg.expense],['in',tg.income]].map(([k,l])=><button key={k} className={'chip press '+(d.kind===k?'on':'')} onClick={()=>setD({...d,kind:k})}>{l}</button>)}</div>
<Inp label="Сумма" inputMode="decimal" value={d.sum} onChange={(e:any)=>setD({...d,sum:e.target.value.replace(/[^\d.]/g,'')})}/><Sel v={d.cat} set={(v:string)=>setD({...d,cat:v})} list={tg.cats}/><Inp label="Эзоҳ" maxLength={80} value={d.note} onChange={(e:any)=>setD({...d,note:e.target.value})}/>
<button className="btn block press" disabled={!(+d.sum>0)} onClick={()=>{add('finance',{...d,sum:+d.sum});onClose()}}>{tg.save}</button></Sheet>)}

export function PersonForm({onClose}:any){const add=useS((s:any)=>s.add);const [d,setD]=useState<any>({city:tg.cities[0],note:''})
const F=[['name','Ном'],['phone','Телефон'],['email','Email'],['telegram','Telegram'],['instagram','Instagram'],['work','Ҷои кор'],['study','Ҷои таҳсил'],['tag','Теғ']]
return(<Sheet title={tg.add+': Шахс'} onClose={onClose}>{F.map(([k,l])=><Inp key={k} label={l} maxLength={60} value={d[k]||''} onChange={(e:any)=>setD({...d,[k]:e.target.value})}/>)}<Sel v={d.city} set={(v:string)=>setD({...d,city:v})} list={tg.cities}/>
<Area label="Эзоҳ" maxLength={300} value={d.note} onChange={(e:any)=>setD({...d,note:e.target.value})}/><button className="btn block press" disabled={!(d.name||'').trim()} onClick={()=>{add('people',{...d,name:d.name.trim()},3);onClose()}}>{tg.save}</button></Sheet>)}
