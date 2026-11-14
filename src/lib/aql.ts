// .aql — формати махсуси «Интизоми Мақсаднок»: сарлавҳаи AQL + фишурдашуда + омехташуда (бинарӣ).
// Дар барномаҳои дигар кушода намешавад; мундариҷа хондашаванда нест. Ин пинҳонкунӣ аст, на рамзгузории қавӣ.
const MAGIC=[0x41,0x51,0x4c,0x02],PASS='intizomi-maqsadnok::aql::v2',te=new TextEncoder(),td=new TextDecoder()
const hash=(b:Uint8Array)=>{let h=2166136261;for(let i=0;i<b.length;i++){h^=b[i];h=Math.imul(h,16777619)}return h>>>0}
const stream=(seed:number)=>{let a=seed|0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)&255}}
const mix=(d:Uint8Array,salt:Uint8Array)=>{const r=stream(hash(new Uint8Array([...te.encode(PASS),...salt]))),o=new Uint8Array(d.length);for(let i=0;i<d.length;i++)o[i]=d[i]^r();return o}
async function gz(d:Uint8Array,dir:'c'|'d'){const t=dir==='c'?new CompressionStream('gzip'):new DecompressionStream('gzip');return new Uint8Array(await new Response(new Blob([d as any]).stream().pipeThrough(t)).arrayBuffer())}
export async function encode(kind:string,data:any){const raw=te.encode(JSON.stringify({kind,v:2,at:Date.now(),data}));let body=raw,flag=0
 if(typeof CompressionStream!=='undefined'){body=await gz(raw,'c');flag=1}
 const salt=crypto.getRandomValues(new Uint8Array(8)),cs=hash(raw),head=new Uint8Array([...MAGIC,flag,...salt,cs>>>24,(cs>>>16)&255,(cs>>>8)&255,cs&255])
 return new Blob([head as any,mix(body,salt) as any],{type:'application/octet-stream'})}
export async function decode(buf:ArrayBuffer){const u=new Uint8Array(buf);if(u.length<18||MAGIC.some((m,i)=>u[i]!==m))throw new Error('format')
 const flag=u[4],salt=u.slice(5,13),cs=((u[13]<<24)|(u[14]<<16)|(u[15]<<8)|u[16])>>>0;let body=mix(u.slice(17),salt)
 if(flag){if(typeof DecompressionStream==='undefined')throw new Error('gz');body=await gz(body,'d')}
 if(hash(body)!==cs)throw new Error('checksum');const o=JSON.parse(td.decode(body));if(!o||typeof o.kind!=='string'||typeof o.data!=='object')throw new Error('shape');return o}
export async function saveAql(name:string,kind:string,data:any){const a=document.createElement('a');a.href=URL.createObjectURL(await encode(kind,data));a.download=name;document.body.append(a);a.click();a.remove()}
export async function readAql(f:File){if(!/\.aql$/i.test(f.name)||f.size>2e7)throw new Error('file');return decode(await f.arrayBuffer())}
