import {useState} from 'react'; import {Award} from 'lucide-react'
import Gov from './Gov'; import {useS} from '../store'; import {tg} from '../i18n/tg'; import {Seg,Head,Count,Ring} from '../ui'; import {today,addDays,levelOf,LV} from '../lib/util'
const GOV=[['Душанбе',412],['Хуҷанд',286],['Кӯлоб',143],['Бохтар',121],['Хоруғ',64],['Истаравшан',58]] as any[],TREND=[40,52,48,65,71,68,90,84,102,118,110,131,140,152]
export default function Stats(){const s=useS();const [tab,setTab]=useState('me');const days=[...Array(7)].map((_,i)=>addDays(today(),i-6));const vals=days.map(d=>s.tasks.filter((x:any)=>x.doneAt===d).length),mx=Math.max(1,...vals)
const lv=levelOf(s.xp),nx=LV[lv+1]??LV[lv],pr=nx>LV[lv]?(s.xp-LV[lv])/(nx-LV[lv]):1,done=s.tasks.filter((x:any)=>x.done).length,maxW=Math.max(0,...Object.values(s.water) as number[])
const ACH=[['Қадами аввал',done>=1],['Даҳ вазифа',done>=10],['Донишманд',s.knowledge.length>=5],['Ҳафтаи устувор',s.streak>=7],['Обнӯш',maxW>=s.waterGoal],['Хонанда',s.books.some((b:any)=>b.status==='done')],['Тамаркуз',s.pomo.length>=5],['Хоби солим',s.sleep.length>=3],['Ҳисобдор',s.finance.length>=5],['Шабакасоз',s.people.length>=3]] as any[]
const pts=TREND.map((v,i)=>`${i*(300/13)},${90-v/160*80}`).join(' ')
return(<div className="page"><Head t={tg.stats}/><Seg v={tab} set={setTab} opts={[['me','Шахсӣ'],['gov','Давлат']]}/>
{tab==='me'?<div className="bento three stg"><div className="card row"><Ring v={pr} size={110}/><div><h3>{tg.levels[lv]}</h3><div className="mu"><Count n={s.xp}/> XP</div><div className="mu sm">Пайгирӣ: {s.streak}</div></div></div>
<div className="card span2"><h3 style={{marginBottom:12}}>7 рӯзи охир</h3><div className="row" style={{alignItems:'flex-end',height:130}}>{vals.map((v,i)=><div key={i} className="grow" style={{textAlign:'center'}}><div style={{height:Math.max(6,v/mx*100),background:'linear-gradient(var(--apri),var(--rose))',borderRadius:10,margin:'0 4px',transition:'height .8s var(--ease)'}}/><div className="mu sm">{days[i].slice(8)}</div></div>)}</div></div>
<div className="card span2"><h3 style={{marginBottom:12}}>{tg.mood}</h3><div className="row">{[1,2,3,4,5].map(m=><button key={m} className={'chip press '+(s.mood[today()]===m?'on':'')} onClick={()=>s.setMood(m)}>{m}</button>)}</div></div>
<div className="card span2"><h3 style={{marginBottom:12}}>Дастовардҳо</h3><div className="bento" style={{gap:8}}>{ACH.map(([n,ok]:any)=><div key={n} className="row" style={{opacity:ok?1:.4}}><Award color={ok?'var(--apri)':'var(--mu)'}/>{n}</div>)}</div></div></div>
:<Gov/>}</div>)}
