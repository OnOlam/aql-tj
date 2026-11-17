import {useS} from '../store'
import {remaining,limitOf,type Feature} from './plan'
import {Crown} from 'lucide-react'

const MSG:any={
  notes:{t:'Ёддошт',d:(n:number)=>`Имрӯз ҳадди ройгон тамом шуд (${n} ёддошт).`},
  people:{t:'Одамон',d:(n:number)=>`Ҳадди ройгон тамом шуд (${n} одам).`},
  tasks:{t:'Вазифаҳо',d:(n:number)=>`Имрӯз ҳадди ройгон тамом шуд (${n} вазифа).`},
  know:{t:'Дониш',d:(n:number)=>`Ин ҳафта ҳадди ройгон тамом шуд (${n} дониш).`},
  library:{t:'Китоб ва аудио',d:()=>`Барои илова кардан ба тарифи Премиум ниёз аст.`},
  ai:{t:'AI Маслиҳатчӣ',d:(n:number)=>`Имрӯз ҳадди ройгон тамом шуд (${n} савол).`},
}

export function UpgradeModal({feature,onClose}:{feature:Feature;onClose:()=>void}){
  const m=MSG[feature]||{t:'',d:()=>''}
  const lim=limitOf(feature)
  return(<div className="fan" onClick={onClose} style={{display:'grid',placeItems:'center',padding:20}}>
    <div className="qa" role="dialog" onClick={e=>e.stopPropagation()} style={{maxWidth:380,width:'100%',animation:'pop .4s var(--spring) both'}}>
      <div style={{textAlign:'center',marginBottom:14}}>
        <div style={{width:64,height:64,margin:'0 auto 12px',borderRadius:'50%',background:'linear-gradient(135deg,#f2b84b,#ee6a58)',display:'grid',placeItems:'center'}}>
          <Crown size={30} color="#fff"/>
        </div>
        <h3 style={{margin:'0 0 8px',fontFamily:'var(--serif)',fontSize:20}}>{m.t}</h3>
        <p style={{margin:0,opacity:.8,fontSize:14}}>{m.d(lim)}</p>
        {feature!=='library'&&<p className="sm mu" style={{margin:'8px 0 0'}}>Ҳадаф: {lim} · Истифодашуда: {lim-(remaining(feature)<0?0:remaining(feature))}</p>}
      </div>
      <button className="btn warm lg block press" onClick={()=>{onClose();alert('Ба зудӣ имконияти пардохт пайваст мешавад. Ҳоло барои озмоишгоҳон коди тахфиф истифода мешавад.')}}>Тарифро навсозӣ кунед</button>
      <button className="btn block press" style={{background:'transparent',color:'#fff',opacity:.7,marginTop:6}} onClick={onClose}>Бозгашт</button>
    </div>
  </div>)
}
