import {useEffect,useState} from 'react'
let ev:any=null;const subs=new Set<()=>void>();const ping=()=>subs.forEach(f=>f())
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;ping()});addEventListener('appinstalled',()=>{ev=null;ping()})
export const standalone=()=>matchMedia('(display-mode: standalone)').matches||(navigator as any).standalone===true
export function useInstall(){const [,f]=useState(0);useEffect(()=>{const s=()=>f(x=>x+1);subs.add(s);return()=>{subs.delete(s)}},[])
 return{can:!!ev&&!standalone(),ios:/iphone|ipad|ipod/i.test(navigator.userAgent)&&!standalone(),install:async()=>{if(!ev)return;ev.prompt();await ev.userChoice;ev=null;ping()}}}
