import {useState,useEffect} from 'react'; 
import {Target,Brain,BarChart3} from 'lucide-react'
import {useS} from '../store'; 
import {tg} from '../i18n/tg'; 
import {Inp,Ring,Logo,Scenic,Atlas} from '../ui'; 
import Privacy from './Privacy'

// ⚠️ DIQQAT: Faqat cloud.ts dan import qilinadi! Boshqa hech narsa yo'q.
import {cloudOn,signUp,signIn,google,redirectResult,saveProfile,reset,errMsg} from '../services/cloud'

const SL=[[Target,'Ҳар рӯз як қадам','Вазифаҳоро ба нақша гиред, иҷро кунед ва пайгирии худро нигоҳ доред.'],[Brain,'Дониш гум намешавад','Такрори фосилавӣ дар 1, 3, 5, 7, 14 ва 30 рӯз донишро дар хотира мустаҳкам мекунад.'],[BarChart3,'Тасвири умумӣ','Омори беном нишон медиҳад, ки одамон дар кишвар чӣ гуна меомӯзанд.']] as any[]

const Mock=({i}:any)=>i===0?<Ring v={.72} size={150}/>:i===1?<div className="row" style={{alignItems:'flex-end'}}>{[1,3,5,7,14,30].map((d,k)=><div key={d} style={{textAlign:'center'}}><div style={{width:12+k*7,height:12+k*7,borderRadius:'50%',background:'linear-gradient(135deg,#f2b84b,#ee6a58)',margin:'0 auto 6px',animation:`pop .7s ${k*.12}s var(--spring) both`}}/><span className="sm" style={{opacity:.7}}>{d}</span></div>)}</div>
:<div className="row" style={{alignItems:'flex-end',height:110}}>{[60,95,45,110,80].map((h,k)=><div key={k} style={{width:26,height:h,borderRadius:10,background:'linear-gradient(#2fd1a8,#4670e6)',animation:`rise .7s ${k*.1}s var(--ease) both`}}/>)}</div>

const ACC='imo-accounts',locals=():any[]=>{try{return JSON.parse(localStorage.getItem(ACC)||'[]')}catch{return[]}}
const localUp=(d:any)=>{const l=locals();if(l.some((a:any)=>a.email===d.email))throw{code:'auth/email-already-in-use'};const a={email:d.email,name:d.name,city:d.city,phone:d.phone};localStorage.setItem(ACC,JSON.stringify([...l,a]));return{...a,uid:'',verified:false,guest:false,local:true}}
const localIn=(email:string)=>{const a=locals().find((x:any)=>x.email===email);if(!a)throw{code:'auth/user-not-found'};return{...a,uid:'',verified:false,guest:false,local:true}}

export const normPhone=(v:string)=>{const d=v.replace(/\D/g,'');return d.length===9?'+992'+d:d.length===12&&d.startsWith('992')?'+'+d:''}
const mailOk=(v:string)=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

export default function Auth(){
  const set=useS((s:any)=>s.patch);
  const [step,setStep]=useState(0);
  const [f,setF]=useState<any>({name:'',city:tg.cities[0],email:'',phone:'',pass:'',ok:false});
  const [err,setErr]=useState('');
  const [busy,setBusy]=useState(false);
  const [info,setInfo]=useState('');
  const [priv,setPriv]=useState(false);
  const [gu,setGu]=useState<any>(null)
  
  const p=(k:string)=>(e:any)=>setF({...f,[k]:e.target.value});
  const phone=normPhone(f.phone)
  
  useEffect(()=>{if(cloudOn)redirectResult().then(u=>u&&done(u)).catch(()=>{})},[])
  
  const done=(u:any)=>{useS.getState().enter(u);if(u.incomplete){setGu(u);setF((x:any)=>({...x,name:u.name,email:u.email}));setStep(6)}else set({user:u})}
  
  const run=async(fn:()=>Promise<any>)=>{setErr('');setInfo('');setBusy(true);try{const u=await fn();if(u)done(u)}catch(e:any){setErr(errMsg(e))}setBusy(false)}
  
  const Ico=step>0&&step<4?SL[step-1][0]:null
  const regOk=f.name.trim()&&mailOk(f.email)&&phone&&f.pass.length>=8&&f.ok
  
  return(<div className="auth"><Scenic i={step}/>
  {step===0&&<div key="w" className="page" style={{textAlign:'center'}}><div className="halo"><Logo size={120}/></div><div className="slogan">{tg.app}</div><p style={{opacity:.8,fontSize:18,margin:'12px 0 28px'}}>Вақт, дониш ва одатҳо дар як ҷо</p><button className="btn warm lg block press" onClick={()=>setStep(1)}>Оғоз кардан</button></div>}
  
  {step>0&&step<4&&<div key={step} className="page"><div className="segs">{[1,2,3].map(i=><i key={i} className={i<=step?'d':''}><b/></i>)}</div><div className="gl" style={{textAlign:'center'}}><div style={{height:160,display:'grid',placeItems:'center'}}><Mock i={step-1}/></div><div className="row" style={{justifyContent:'center',margin:'6px 0'}}>{Ico&&<Ico size={22} color="#f2b84b"/>}</div>
  <h1 style={{fontSize:28,margin:'4px 0 8px'}}>{SL[step-1][1]}</h1><p style={{opacity:.8,margin:'0 0 20px'}}>{SL[step-1][2]}</p><button className="btn warm lg block press" onClick={()=>setStep(step+1)}>{step<3?'Идома':'Давом додан'}</button><button className="btn block press" style={{background:'transparent',color:'#fff',opacity:.7,marginTop:6}} onClick={()=>setStep(4)}>Гузаштан</button></div></div>}
  
  {step>=4&&<div key={step} className="page"><div className="halo" style={{width:84,height:84,margin:'0 auto 34px'}}><Logo size={80}/></div><div className="gl">
  {!cloudOn&&<div className="badge w" style={{display:'block',whiteSpace:'normal',textAlign:'center',marginBottom:12}}>Ҳолати санҷишӣ: сервер пайваст нашудааст. Ҳисоб танҳо дар ин дастгоҳ захира мешавад ва парол санҷида намешавад.</div>}
  
  {step===4?<><h1 style={{fontSize:28,textAlign:'center',marginBottom:16}}>{tg.login}</h1><Inp label="Email" type="email" autoComplete="email" value={f.email} onChange={p('email')}/><Inp label="Парол" type="password" autoComplete="current-password" value={f.pass} onChange={p('pass')}/>
  <button className="btn warm lg block press" disabled={busy||!mailOk(f.email)||!f.pass} onClick={()=>run(()=>cloudOn?signIn(f.email.trim(),f.pass):Promise.resolve(localIn(f.email.trim())))}>{tg.login}</button>
  <button className="btn block press" style={{background:'transparent',color:'#fff',opacity:.8,marginTop:4}} disabled={!mailOk(f.email)||busy} onClick={()=>run(async()=>{if(!cloudOn){setInfo('Санҷишӣ: хати барқарорсозӣ фиристода намешавад.');return}await reset(f.email.trim());setInfo('Мактуб барои барқарор кардани парол фиристода шуд.')})}>Парол фаромӯш шуд?</button></>
  
  :step===5?<><h1 style={{fontSize:28,textAlign:'center',marginBottom:16}}>Рӯйхат шудан</h1><Inp label="Ном" maxLength={40} value={f.name} onChange={p('name')}/><Inp label="Email (Gmail)" type="email" autoComplete="email" value={f.email} onChange={p('email')}/>
  <Inp label="Телефон (+992 ...)" type="tel" inputMode="tel" autoComplete="tel" value={f.phone} onChange={p('phone')}/><select value={f.city} onChange={p('city')}>{tg.cities.map(c=><option key={c}>{c}</option>)}</select><Inp label="Парол (камаш 8 аломат)" type="password" autoComplete="new-password" value={f.pass} onChange={p('pass')}/>
  <label className="row sm" style={{marginBottom:14,alignItems:'flex-start'}}><input type="checkbox" style={{width:22,height:22,margin:0}} checked={f.ok} onChange={e=>setF({...f,ok:e.target.checked})}/><span>Бо <button className="ib" style={{display:'inline',padding:0,color:'#f2b84b',textDecoration:'underline'}} onClick={()=>setPriv(true)}>сиёсати махфият</button> розӣ ҳастам</span></label>
  <button className="btn warm lg block press" disabled={busy||!regOk} onClick={()=>run(()=>{const d={name:f.name.trim(),email:f.email.trim(),phone,city:f.city,password:f.pass};return cloudOn?signUp(d):Promise.resolve(localUp(d))})}>Сохтани ҳисоб</button></>
  
  :<><h1 style={{fontSize:26,textAlign:'center',marginBottom:6}}>Маълумотро пурра кунед</h1><p style={{opacity:.75,textAlign:'center',margin:'0 0 14px'}}>{gu?.email}</p><Inp label="Ном" maxLength={40} value={f.name} onChange={p('name')}/><Inp label="Телефон (+992 ...)" type="tel" inputMode="tel" value={f.phone} onChange={p('phone')}/><select value={f.city} onChange={p('city')}>{tg.cities.map(c=><option key={c}>{c}</option>)}</select>
  <button className="btn warm lg block press" disabled={busy||!f.name.trim()||!phone} onClick={()=>run(async()=>{await saveProfile(gu.uid,{name:f.name.trim(),city:f.city,phone,email:gu.email});set({user:{...gu,name:f.name.trim(),city:f.city,phone,incomplete:false}});return null})}>Захира</button></>}
  
  {err&&<div className="badge r" style={{display:'block',margin:'10px 0',textAlign:'center'}}>{err}</div>}
  {info&&<div className="badge g" style={{display:'block',margin:'10px 0',textAlign:'center'}}>{info}</div>}
  
  {step<6&&<><button className="btn lg block press" style={{marginTop:10,background:'#fff',color:'#1f1f1f',display:'flex',alignItems:'center',justifyContent:'center',gap:10,fontWeight:500}} disabled={busy||!cloudOn} onClick={()=>run(google)}><svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true" style={{flexShrink:0}}><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg><span>{cloudOn?'Бо Google ворид шавед':'Google (пас аз пайвасти сервер)'}</span></button>
  <div className="row sp" style={{marginTop:12}}><button className="ib" style={{color:'#fff'}} onClick={()=>{setErr('');setStep(step===4?5:4)}}>{step===4?'Ҳисоб надоред? Рӯйхат шавед':'Ҳисоб доред? Ворид шавед'}</button></div></>}
  
  {step<6&&<button className="btn lg block press" style={{marginTop:8,background:'#ffffff1c',color:'#fff'}} onClick={()=>{useS.getState().enter({guest:true});set({user:{name:tg.guest,city:f.city,guest:true}})}}>{tg.guest}</button>}</div>
  <div style={{marginTop:14,borderRadius:6,overflow:'hidden',opacity:.9}}><Atlas h={8}/></div></div>}
  {priv&&<Privacy onClose={()=>setPriv(false)}/>}</div>)}
