// Firebase (Auth + Firestore) — танҳо вақте боргирӣ мешавад, ки калидҳо дар .env гузошта шуда бошанд.
const E:any=import.meta.env,iso=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10)
export const cloudOn=!!E.VITE_FB_API_KEY
let P:Promise<any>|null=null
const boot=()=>P||(P=(async()=>{
 const [a,A,F,C]=await Promise.all([import('firebase/app'),import('firebase/auth'),import('firebase/firestore'),import('firebase/app-check')])
 const app=a.initializeApp({apiKey:E.VITE_FB_API_KEY,authDomain:E.VITE_FB_AUTH_DOMAIN,projectId:E.VITE_FB_PROJECT_ID,appId:E.VITE_FB_APP_ID})
 // ✅ App Check — Fraud Defense (reCAPTCHA Enterprise) bilan himoya
 try{
  if(E.VITE_RECAPTCHA_SITE_KEY){
   C.initializeAppCheck(app,{provider:new C.ReCaptchaEnterpriseProvider(E.VITE_RECAPTCHA_SITE_KEY),isTokenAutoRefreshEnabled:true})
  }
 }catch(e){console.warn('App Check:',(e as any)?.code||e)}
 const auth=A.getAuth(app);auth.languageCode='tg';return{A,F,auth,db:F.getFirestore(app)}})())
const M:any={'auth/invalid-credential':'Email ё парол нодуруст.','auth/wrong-password':'Email ё парол нодуруст.','auth/user-not-found':'Email ё парол нодуруст.','auth/email-already-in-use':'Ин email аллакай сабт шудааст. Ворид шавед.','auth/weak-password':'Парол хеле осон аст.','auth/invalid-email':'Email нодуруст аст.','auth/network-request-failed':'Интернет нест.','auth/too-many-requests':'Кӯшишҳо зиёд шуд. Каме интизор шавед.','auth/popup-closed-by-user':'Ворид бекор шуд.','auth/requires-recent-login':'Аз нав ворид шавед ва такрор кунед.'}
export const errMsg=(e:any)=>M[e?.code]||'Хатогӣ рӯй дод. Дубора кӯшиш кунед.'
const prof=(u:any,p:any={})=>({uid:u.uid,email:u.email,name:p.name||u.displayName||'',city:p.city||'',phone:p.phone||'',verified:u.emailVerified,guest:false,incomplete:!(p.phone&&p.city)})
async function getProf(c:any,u:any){const s=await c.F.getDoc(c.F.doc(c.db,'users',u.uid));return s.exists()?s.data():{}}
const bump=async(c:any)=>{try{await c.F.setDoc(c.F.doc(c.db,'analytics_meta','global'),{users:c.F.increment(1)},{merge:true})}catch{}}
export async function signUp(d:any){const c=await boot();const {user}=await c.A.createUserWithEmailAndPassword(c.auth,d.email,d.password);await c.A.updateProfile(user,{displayName:d.name});c.A.sendEmailVerification(user).catch(()=>{})
 await c.F.setDoc(c.F.doc(c.db,'users',user.uid),{name:d.name,city:d.city,phone:d.phone,phoneVerified:false,email:d.email,createdAt:c.F.serverTimestamp()});bump(c);return prof(user,d)}
export async function signIn(email:string,password:string){const c=await boot();const {user}=await c.A.signInWithEmailAndPassword(c.auth,email,password);return prof(user,await getProf(c,user))}
export async function google(){const c=await boot();const pr=new c.A.GoogleAuthProvider();try{const {user}=await c.A.signInWithPopup(c.auth,pr);return prof(user,await getProf(c,user))}catch(e:any){if(e?.code==='auth/popup-blocked'){await c.A.signInWithRedirect(c.auth,pr);return null}throw e}}
export async function redirectResult(){const c=await boot();const r=await c.A.getRedirectResult(c.auth);return r?.user?prof(r.user,await getProf(c,r.user)):null}
export async function saveProfile(uid:string,p:any){const c=await boot();const ex=await c.F.getDoc(c.F.doc(c.db,'users',uid));await c.F.setDoc(c.F.doc(c.db,'users',uid),{...p,phoneVerified:false,createdAt:c.F.serverTimestamp()},{merge:true});if(!ex.exists())bump(c)}
export async function reset(email:string){const c=await boot();await c.A.sendPasswordResetEmail(c.auth,email)}
export async function resend(){const c=await boot();await c.A.sendEmailVerification(c.auth.currentUser)}
export async function refreshVerified(){const c=await boot();await c.auth.currentUser?.reload();return !!c.auth.currentUser?.emailVerified}
export async function signOutCloud(){const c=await boot();await c.A.signOut(c.auth)}
export async function currentUser(){const c=await boot();await c.auth.authStateReady();return c.auth.currentUser}
export async function deleteAccount(){const c=await boot(),u=c.auth.currentUser;if(!u)return;await c.F.deleteDoc(c.F.doc(c.db,'users',u.uid,'data','state')).catch(()=>{});await c.F.deleteDoc(c.F.doc(c.db,'users',u.uid)).catch(()=>{});await c.A.deleteUser(u)}
export async function pushState(obj:any){const c=await boot(),u=c.auth.currentUser;if(!u)throw new Error('auth');const json=JSON.stringify(obj);if(json.length>900000)throw new Error('size')
 await c.F.setDoc(c.F.doc(c.db,'users',u.uid,'data','state'),{json,updatedAt:c.F.serverTimestamp()});localStorage.setItem('imo-sync',String(Date.now()))}
export async function pullState(){const c=await boot(),u=c.auth.currentUser;if(!u)return null;const s=await c.F.getDoc(c.F.doc(c.db,'users',u.uid,'data','state'));return s.exists()?JSON.parse(s.data().json):null}
// Омори беном: танҳо ҳисобкунакҳои умумӣ ва шаҳр, бе uid ва маълумоти шахсӣ.
const pend:any={};let tm:any
export function track(k:string,n=1){if(!cloudOn||n<=0)return;pend[k]=(pend[k]||0)+n;clearTimeout(tm);tm=setTimeout(flush,20000)}
async function flush(){const c=await boot();if(!c.auth.currentUser)return;const p={...pend};for(const k in pend)delete pend[k]
 const city=JSON.parse(localStorage.getItem('imo-state')||'{}').state?.user?.city||'—',I=c.F.increment,d:any={};if(p.open){d.active=I(p.open);d.cities={[city]:I(p.open)}};if(p.tasks)d.tasks=I(p.tasks);if(p.pomo)d.pomo=I(p.pomo);if(p.pages)d.pages=I(p.pages)
 try{await c.F.setDoc(c.F.doc(c.db,'analytics_daily',iso()),d,{merge:true})}catch{}}
export async function loadGov() {
  const c = await boot()
  // 30 рӯзи охирро ҳисоб мекунем
  const days = [...Array(30)].map((_, i) => {
    const x = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4)
    x.setDate(x.getDate() - 29 + i)
    return x.toISOString().slice(0, 10)
  })
  
  // Ҳамаи санаҳои 30 рӯзаро аз Firestore мехонем
  const ss = await Promise.all(days.map(d => c.F.getDoc(c.F.doc(c.db, 'analytics_daily', d))))
  
  const cities: any = {}
  let tasks = 0, pomo = 0, pages = 0, active = 0
  
  ss.forEach((s: any) => {
    const x = s.exists() ? s.data() : {}
    tasks += x.tasks || 0
    pomo += x.pomo || 0
    pages += x.pages || 0
    active += x.active || 0 // Ҷамъи истифодабарандагони фаъоли ҳар рӯз
    
    for (const k in x.cities || {}) {
      cities[k] = (cities[k] || 0) + x.cities[k]
    }
  })
  
  return {
    users: active, // Рақами умумии фаъол дар 30 рӯз
    active,
    tasks,
    pomo,
    pages,
    cities,
    trend: ss.map(s => s.exists() ? s.data().active || 0 : 0)
  }
}
// Foydalanuvchining tarif huquqini o'qish
export async function getEntitlement(uid: string) {
  const c = await boot()
  const doc = await c.F.getDoc(c.F.doc(c.db, 'entitlements', uid))
  return doc.exists() ? doc.data() : { plan: 'free', expiresAt: null }
}
// Firebase ID token olish
export async function getIdToken(): Promise<string | null> {
  const c = await boot()
  return c.auth.currentUser?.getIdToken() || null
}

// Promo kodni ishlatish
export async function redeemPromo(code: string) {
  const c = await boot()
  const u = c.auth.currentUser
  if (!u) throw new Error('auth')

  const promoRef = c.F.doc(c.db, 'promos', code)
  const promoSnap = await c.F.getDoc(promoRef)
  
  if (!promoSnap.exists()) {
    return { success: false, error: 'Код ёфт нашуд' }
  }

  const promo = promoSnap.data()
  
  if (promo.expiresAt && promo.expiresAt < Date.now()) {
    return { success: false, error: 'Код мӯҳлаташ тамом шуд' }
  }

  if (promo.usedBy && promo.usedBy.includes(u.uid)) {
    return { success: false, error: 'Шумо ин кодро аллакай истифода кардед' }
  }

  if (promo.maxUses && promo.currentUses >= promo.maxUses) {
    return { success: false, error: 'Код истифода шуда тамом шуд' }
  }

  // Entitlement yaratish
  const entRef = c.F.doc(c.db, 'entitlements', u.uid)
  await c.F.setDoc(entRef, {
    plan: 'premium',
    expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000,
    activatedAt: Date.now(),
    promoCode: code,
  }, { merge: true })

  return { success: true, message: 'Тарифи шумо Премиум ба 30 рӯз навсозӣ шуд!' }
}
