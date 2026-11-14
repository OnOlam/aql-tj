// Cloudflare Worker (бепул). Калити Groq дар Secret: GROQ_KEY; иҷозат: ALLOWED="https://domeni-shumo,http://localhost:5173"
const SYS='Ту маслиҳатчии шахсӣ ҳастӣ. Танҳо бо забони тоҷикӣ (кирилликӣ), кӯтоҳ ва амалӣ ҷавоб деҳ. Контексти корбар: '
export default{async fetch(req,env){const o=req.headers.get('Origin')||'',ok=(env.ALLOWED||'').split(',').includes(o)
const cors={'Access-Control-Allow-Origin':ok?o:'null','Access-Control-Allow-Methods':'POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type',Vary:'Origin'}
if(req.method==='OPTIONS')return new Response(null,{headers:cors});if(req.method!=='POST'||!ok)return new Response('forbidden',{status:403,headers:cors})
let b;try{b=await req.json()}catch{return new Response('bad',{status:400,headers:cors})}
const text=String(b.text||'').slice(0,500),ctx=String(b.ctx||'').slice(0,300);if(!text)return new Response('bad',{status:400,headers:cors})
const r=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+env.GROQ_KEY},body:JSON.stringify({model:'llama-3.1-8b-instant',max_tokens:300,messages:[{role:'system',content:SYS+ctx},{role:'user',content:text}]})})
const j=await r.json();return new Response(JSON.stringify({answer:j.choices?.[0]?.message?.content||''}),{headers:{...cors,'Content-Type':'application/json'}})}}
