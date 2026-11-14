export const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10)
export const addDays=(d:string,n:number)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)}
export const STEPS=[1,3,5,7,14,30]
export function review(k:any,g:string){const step=g==='easy'?Math.min(k.step+1,5):g==='hard'?k.step:0;return {...k,step,nextReview:addDays(today(),STEPS[step])}}
export const LV=[0,100,300,600,1000,1600,2400,3500]
export const levelOf=(xp:number)=>Math.max(0,LV.filter(v=>xp>=v).length-1)
export const money=(n:number)=>new Intl.NumberFormat('ru-RU').format(Math.round(n))+' с.'
export const MONTHS=['Январ','Феврал','Март','Апрел','Май','Июн','Июл','Август','Сентябр','Октябр','Ноябр','Декабр']
export const WD=['Дш','Сш','Чш','Пш','Ҷм','Шб','Яш']
export const safe=(s:string)=>String(s||'').replace(/[^\w.]/g,'').slice(0,40)
