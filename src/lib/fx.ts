import {useEffect,useState} from 'react'
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
export const vib=(n=15)=>{try{if(JSON.parse(localStorage.getItem('imo-state')||'{}').state?.vib!==false)navigator.vibrate?.(n)}catch{}}
export function burst(x=innerWidth/2,y=innerHeight/2){if(calm())return;const c=document.createElement('canvas');c.width=innerWidth;c.height=innerHeight;c.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:99';document.body.append(c)
const g=c.getContext('2d')!,cl=['#5b86ff','#ffb347','#2fd8a4','#ff5c7c','#fff'];const p=[...Array(90)].map(()=>({x,y,vx:(Math.random()-.5)*14,vy:-Math.random()*14-3,s:3+Math.random()*5,c:cl[Math.random()*5|0],r:Math.random()*6}));let t=0
const f=()=>{g.clearRect(0,0,c.width,c.height);p.forEach(q=>{q.vy+=.35;q.x+=q.vx;q.y+=q.vy;q.r+=.2;g.fillStyle=q.c;g.save();g.translate(q.x,q.y);g.rotate(q.r);g.fillRect(-q.s/2,-q.s/2,q.s,q.s*.6);g.restore()});++t<100?requestAnimationFrame(f):c.remove()};f()}
export function useCount(n:number,ms=900){const [v,setV]=useState(calm()?n:0);useEffect(()=>{if(calm()){setV(n);return}let raf:number;const s=performance.now();const f=(t:number)=>{const k=Math.min(1,(t-s)/ms);setV(Math.round(n*(1-Math.pow(1-k,3))));if(k<1)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f);return()=>cancelAnimationFrame(raf)},[n]);return v}
