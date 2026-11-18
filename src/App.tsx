import {useState,useEffect} from 'react'; import {Home as HomeI,ListTodo,Brain,BarChart3,Plus,Sparkles,StickyNote,Wallet,Droplets,Users,Timer,ChevronLeft,User,Sun,Moon} from 'lucide-react'
import {useS} from './store'; import {tg} from './i18n/tg'; import {TOOLS} from './pages/Home'; import {vib} from './lib/fx'
import Auth from './pages/Auth'; import Home from './pages/Home'; import Tasks from './pages/Tasks'; import Know from './pages/Know'; import Notes from './pages/Notes'; import Stats from './pages/Stats'
import Profile from './pages/Profile'; import AI from './pages/AI'; import Fin from './pages/Fin'; import People from './pages/People'; import Library from './pages/Library'; import Billing from './pages/Billing'; import Methods from './pages/Methods'
import {Logo,Atlas} from './ui'; import {cloudOn,currentUser,pullState,pushState,track,getIdToken,getEntitlement} from './services/cloud'; import {snapshot} from './store'; import {Calendar,TimerPage,Trackers} from './pages/Time'; import {TaskForm,KnowForm,NoteForm,FinForm,PersonForm} from './forms'; import {today} from './lib/util'; import {UpgradeModal} from './lib/UpgradeModal'
const TABS=[['home',tg.home,HomeI],['tasks',tg.tasks,ListTodo],null,['know',tg.know,Brain],['stats',tg.stats,BarChart3]] as any[]
const TITLES:any={home:tg.home,tasks:tg.tasks,know:tg.know,stats:tg.stats,notes:tg.notes,calendar:'Тақвим',timer:'Таймер',trackers:'Пайгирҳо',library:'Китоб ва аудио',fin:tg.fin,people:'Одамон',methods:'Усулҳо',ai:tg.ai,profile:tg.profile,billing:'Тарифҳо'}
export default function App(){const s=useS();const [page,setPage]=useState(()=>{const g=new URLSearchParams(location.search).get('go');return g&&['tasks','know','stats','notes','timer','library','fin','people','calendar','trackers','methods','ai','profile','billing'].includes(g)?g:'home'});const [form,setForm]=useState<string|null>(null);const [fan,setFan]=useState(false)
useEffect(()=>{document.documentElement.dataset.theme=s.theme},[s.theme])
useEffect(()=>{const i=setInterval(()=>{const d=new Date();if(s.notif&&d.getHours()===20&&d.getMinutes()===0&&'Notification' in window&&Notification.permission==='granted'&&s.tasks.some((x:any)=>!x.done&&(!x.due||x.due<=today())))new Notification('Интизоми Мақсаднок: вазифаҳои имрӯз боқӣ мондаанд')},60000);return()=>clearInterval(i)},[s.notif,s.tasks])
useEffect(()=>{if(!cloudOn||!s.user?.uid)return;let t:any,off=false;(async()=>{const u=await currentUser();if(!u){s.patch({user:null});return}
 try{
   // 1. Entitlement'ni yuklash
   const {getEntitlement} = await import('./services/cloud')
   const ent = await getEntitlement(u.uid)
useS.getState().patch({ plan: ent.plan || 'free', planExpires: ent.expiresAt || null })
// ✅ Yangi: AI hisoblagichni SERVERDAN o'qish
const aiUrl = import.meta.env.VITE_AI_URL as string | undefined
if (aiUrl) {
  try {
    const t = await getIdToken()
    const ur = await fetch(aiUrl.replace(/\/ai$/, '/usage'), { headers: { Authorization: `Bearer ${t}` } })
    if (ur.ok) { const uj = await ur.json(); useS.getState().patch({ aiUsed: uj.used || 0 }) }
  } catch {}
}
   
   // 2. Holatni sinxronlash
   const c=await pullState();if(c)useS.getState().merge(c);await pushState(snapshot(useS.getState()))
 }catch{}
 if(localStorage.getItem('imo-open')!==today()){localStorage.setItem('imo-open',today());track('open')}})()
 const un=useS.subscribe(()=>{clearTimeout(t);t=setTimeout(()=>pushState(snapshot(useS.getState())).catch(()=>{}),8000)});return()=>{off=true;un();clearTimeout(t)}},[s.user?.uid])
const go=(p:string)=>{setPage(p);setFan(false)}
const boot=<div className="boot"><div style={{textAlign:'center'}}><div className="halo"><Logo size={110}/></div><h2>{tg.app}</h2><div style={{width:150,margin:'14px auto 0',borderRadius:5,overflow:'hidden'}}><Atlas h={10}/></div></div></div>
const aur=<div className="aurora"><i/><i/><i/></div>
if(!s.user)return<>{aur}{boot}<div style={{position:'relative',zIndex:1,height:'100%'}}><Auth/></div></>
const P:any={home:<Home go={go}/>,tasks:<Tasks form={setForm}/>,know:<Know form={setForm}/>,stats:<Stats/>,notes:<Notes form={setForm}/>,calendar:<Calendar/>,timer:<TimerPage/>,trackers:<Trackers/>,library:<Library/>,fin:<Fin form={setForm}/>,people:<People/>,methods:<Methods go={go}/>,ai:<AI/>,profile:<Profile/>,billing:<Billing/>}
const main=TABS.filter(Boolean).some((t:any)=>t[0]===page)
const Q=[[ListTodo,tg.tasks,()=>setForm('task'),'linear-gradient(135deg,#5b86ff,#3a5bd9)'],[Brain,tg.know,()=>setForm('know'),'linear-gradient(135deg,#2fd8a4,#0c9a72)'],[StickyNote,tg.notes,()=>setForm('note'),'linear-gradient(135deg,#ffb347,#f08a00)'],[Wallet,tg.fin,()=>setForm('fin'),'linear-gradient(135deg,#ff6584,#d93659)'],[Users,'Одамон',()=>setForm('person'),'linear-gradient(135deg,#3fc1ff,#2a7bff)'],[Timer,'Таймер',()=>go('timer'),'linear-gradient(135deg,#9a7bff,#6a45e8)']] as any[]
const SI=(k:string,l:string,I:any)=><button key={k} className={'si'+(page===k?' on':'')} onClick={()=>go(k)}><I size={20}/>{l}</button>
return(<>{aur}{boot}<div className="app">
<aside className="side"><div className="row" style={{padding:'0 8px 14px'}}><button className="orb" aria-label={tg.ai} onClick={()=>go('ai')}><Logo size={40}/></button><b style={{fontFamily:'var(--serif)',fontSize:17,lineHeight:1.2}}>{tg.app}</b></div>
{SI('home',tg.home,HomeI)}{SI('tasks',tg.tasks,ListTodo)}{SI('know',tg.know,Brain)}{SI('stats',tg.stats,BarChart3)}<div className="sc">Асбобҳо</div>{TOOLS.map(([k,l,I]:any)=>SI(k,l,I))}
<div style={{flex:1}}/><button className="btn warm press" onClick={()=>setFan(true)} style={{margin:'12px 0'}}><Plus size={18}/>{tg.add}</button>{SI('ai',tg.ai,Sparkles)}{SI('profile',tg.profile,User)}{SI('billing','Тарифҳо',Wallet)}
<button className="si" onClick={()=>s.patch({theme:s.theme==='dark'?'light':'dark'})}>{s.theme==='dark'?<Sun size={20}/>:<Moon size={20}/>}{tg.theme}</button></aside>
<div className="col"><header className="top">{main?<button className="orb" aria-label={tg.ai} onClick={()=>go('ai')}><Logo size={40}/></button>:<button className="ib" aria-label="Бозгашт" onClick={()=>go('home')}><ChevronLeft/></button>}
<b className="grow" style={{fontFamily:'var(--serif)',fontSize:18}}>{TITLES[page]}</b><button className="chip press" onClick={()=>go('profile')}><User size={16}/>{s.user.name}</button></header>
<main className="main" key={page}>{P[page]}</main>
<nav className="nav">{TABS.map(t=>t?<button key={t[0]} className={page===t[0]?'on':''} onClick={()=>go(t[0])}>{(()=>{const I=t[2];return <I size={22}/>})()}{t[1]}</button>:<button key="fab" className={'fab press'+(fan?' open':'')} aria-label={tg.add} onClick={()=>setFan(!fan)}><Plus size={30}/></button>)}</nav></div>
{fan&&<><div className="fan" onClick={()=>setFan(false)}/><div className="qa" role="menu" aria-label={tg.add}><div className="mu sm" style={{textAlign:'center',marginBottom:12}}>Тез илова кардан</div><div className="qg">{Q.map(([I,l,fn,c]:any,i:number)=><button key={l} role="menuitem" style={{animationDelay:i*45+'ms'}} onClick={()=>{setFan(false);fn()}}><b style={{background:c}}><I size={24}/></b>{l}</button>)}</div></div></>}</div>{form==='task'&&<TaskForm onClose={()=>setForm(null)}/>}{form==='know'&&<KnowForm onClose={()=>setForm(null)}/>}{form==='note'&&<NoteForm onClose={()=>setForm(null)}/>}{form==='fin'&&<FinForm onClose={()=>setForm(null)}/>}{form==='person'&&<PersonForm onClose={()=>setForm(null)}/>}{s.upgrade&&<UpgradeModal feature={s.upgrade.feature} onClose={()=>s.patch({upgrade:null})} onNavigate={()=>setPage('billing')}/>}</>)}
