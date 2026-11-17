import {create} from 'zustand'; import {persist} from 'zustand/middleware'
import {today,addDays,review,STEPS} from './lib/util'; import {track} from './services/cloud'
import {isBlocked,incrementUsage,type Feature} from './lib/plan'
export const COLS=['tasks','notes','knowledge','finance','books','people','pomo','sleep']
export const uid=()=>Math.random().toString(36).slice(2,10)
// Qaysi kolleksiya qaysi limit bilan bog'langan (qolganlari cheksiz)
const LIM:any={tasks:'tasks',notes:'notes',people:'people',books:'library'}
const init={v:2,user:null as any,owner:null as any,upgrade:null as any,plan:'free' as 'free'|'premium',planExpires:null as number|null,xp:0,streak:0,lastDay:'',focus:'',theme:'dark',vib:true,notif:false,waterGoal:8,sleepGoal:8,goal:0,
tasks:[],audio:[],notes:[],knowledge:[],finance:[],books:[],people:[],pomo:[],sleep:[],water:{},mood:{}} as any
export const useS=create<any>()(persist((set,get)=>({...init,
 patch:(p:any)=>set(p),
 enter:(u:any)=>{const own=u?.guest?'guest':(u?.uid||u?.email||null);if(get().owner===own)return;set({owner:own,upgrade:null,tasks:[],audio:[],notes:[],knowledge:[],finance:[],books:[],people:[],pomo:[],sleep:[],water:{},mood:{},xp:0,streak:0,lastDay:'',focus:''})},
 gain:(n:number)=>{const t=today(),s=get();let streak=s.streak;if(s.lastDay!==t)streak=s.lastDay===addDays(t,-1)?s.streak+1:1;set({xp:s.xp+n,streak,lastDay:t})},
 add:(k:string,x:any,xp=0)=>{
  const f=LIM[k] as Feature|undefined
  if(f&&isBlocked(f)){set({upgrade:{feature:f}});return false}
  set((s:any)=>({[k]:[{id:uid(),date:today(),...x},...s[k]]}))
  if(f)incrementUsage(f)
  if(xp)get().gain(xp)
  return true
},
 upd:(k:string,id:string,p:any)=>set((s:any)=>({[k]:s[k].map((i:any)=>i.id===id?{...i,...p}:i)})),
 del:(k:string,id:string)=>set((s:any)=>({[k]:s[k].filter((i:any)=>i.id!==id)})),
 toggleTask:(id:string)=>{const t=get().tasks.find((x:any)=>x.id===id);if(!t)return;get().upd('tasks',id,{done:!t.done,doneAt:t.done?null:today()});if(!t.done){get().gain(t.important?15:10);track('tasks')}},
 addKnow:(x:any)=>{if(isBlocked('know')){set({upgrade:{feature:'know'}});return false}
  get().add('knowledge',{step:0,nextReview:addDays(today(),STEPS[0]),...x},5);incrementUsage('know');return true},
 reviewKnow:(id:string,g:string)=>{set((s:any)=>({knowledge:s.knowledge.map((k:any)=>k.id===id?review(k,g):k)}));get().gain(g==='forgot'?2:6)},
 addWater:()=>{const t=today();set((s:any)=>({water:{...s.water,[t]:(s.water[t]||0)+1}}));get().gain(2)},
 setMood:(m:number)=>set((s:any)=>({mood:{...s.mood,[today()]:m}})),
 merge:(d:any)=>{const s=get(),out:any={};let n=0;const ok=(x:any)=>x&&typeof x==='object'&&typeof x.id==='string'
  for(const k of COLS)if(Array.isArray(d[k])){const have=new Set(s[k].map((x:any)=>x.id));const add=d[k].filter((x:any)=>ok(x)&&!have.has(x.id)).slice(0,5000);n+=add.length;out[k]=[...s[k],...add]}
  for(const k of ['water','mood'])if(d[k]&&typeof d[k]==='object')out[k]={...d[k],...s[k]}
  if(typeof d.xp==='number')out.xp=Math.max(s.xp,d.xp);if(typeof d.streak==='number')out.streak=Math.max(s.streak,d.streak);set(out);return n},
reset:()=>set({...init})}),{name:'imo-state'}))

export const snapshot=(s:any)=>{const {tasks,notes,knowledge,finance,books,people,pomo,sleep,water,mood,xp,streak,waterGoal,sleepGoal,goal}=s;return{tasks,notes,knowledge,finance,books,people,pomo,sleep,water,mood,xp,streak,waterGoal,sleepGoal,goal}}
