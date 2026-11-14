// Аудиофайлҳо дар IndexedDB нигоҳ дошта мешаванд (баъди нав кардани саҳифа ҳам мемонанд, оффлайн кор мекунанд).
const ST='audio',open=()=>new Promise<IDBDatabase>((res,rej)=>{const r=indexedDB.open('imo-files',1);r.onupgradeneeded=()=>r.result.createObjectStore(ST);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})
const tx=async(m:IDBTransactionMode,f:(s:IDBObjectStore)=>IDBRequest)=>{const d=await open();return new Promise<any>((res,rej)=>{const r=f(d.transaction(ST,m).objectStore(ST));r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
export const putFile=(id:string,f:Blob)=>tx('readwrite',s=>s.put(f,id))
export const delFile=(id:string)=>tx('readwrite',s=>s.delete(id)).catch(()=>{})
const urls:Record<string,string>={}
export async function fileUrl(id:string){if(urls[id])return urls[id];const f=await tx('readonly',s=>s.get(id)).catch(()=>null);return f?(urls[id]=URL.createObjectURL(f)):''}
