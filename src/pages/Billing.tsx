import {useState} from 'react'
import {Check, Crown, Zap} from 'lucide-react'
import {useS} from '../store'
import {Head} from '../ui'
import {limitOf, used, DEFAULTS, type Feature} from '../lib/plan'
import {redeemPromo} from '../services/cloud'

const FEATURES = [
  {key: 'ai' as Feature, label: 'AI Маслиҳатчӣ', period: 'day'},
  {key: 'people' as Feature, label: 'Одамон', period: 'total'},
  {key: 'notes' as Feature, label: 'Ёддошт', period: 'day'},
  {key: 'tasks' as Feature, label: 'Вазифаҳо', period: 'day'},
  {key: 'know' as Feature, label: 'Дониш', period: 'week'},
  {key: 'library' as Feature, label: 'Китоб ва аудио', period: 'total'},
]

const PERIOD_LABEL: Record<string, string> = {
  day: 'дар рӯз',
  week: 'дар ҳафта',
  total: 'ҷамъ'
}

export default function Billing() {
  const s = useS()
  const isPremium = s.plan === 'premium' && (!s.planExpires || s.planExpires > Date.now())
  const [promo, setPromo] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const applyPromo = async () => {
    if (!promo.trim()) return
    setBusy(true)
    setMsg('')
    try {
      const result = await redeemPromo(promo.trim().toUpperCase())
      if (result.success) {
        setMsg('✅ ' + (result.message || 'Тарифи шумо навсозӣ шуд!'))
        useS.getState().patch({
          plan: 'premium',
          planExpires: Date.now() + 30 * 24 * 60 * 60 * 1000
        })
        setPromo('')
      } else {
        setMsg('❌ ' + (result.error || 'Код нодуруст.'))
      }
    } catch (e: any) {
      setMsg('❌ ' + (e.message || 'Хатогӣ рӯй дод.'))
    }
    setBusy(false)
  }

  const renderFeatureRow = (f: typeof FEATURES[0], planId: 'free' | 'premium', isFreeInactive: boolean) => {
    const plan = DEFAULTS[planId]
    const lim = (plan as any)[`${f.key}N`]
    const u = used(f.key)
    const isUnlimited = lim < 0
    const periodText = PERIOD_LABEL[f.period] || ''

    // Free karta (Premium foydalanuvchi uchun o'chirilgan)
    if (planId === 'free') {
      return (
        <li key={f.key} style={{
          padding: '8px 0',
          borderBottom: '1px solid var(--ln)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          opacity: isFreeInactive ? 0.4 : 1,
          pointerEvents: isFreeInactive ? 'none' : 'auto'
        }}>
          <span style={{fontSize: 14}}>{f.label}</span>
          <span style={{fontSize: 13, opacity: 0.8}}>
            {isUnlimited ? '♾️' : lim === 0 ? '✗' : `${u}/${lim} ${periodText}`}
          </span>
        </li>
      )
    }

    // Premium karta (haqiqiy ishlatgan)
    return (
      <li key={f.key} style={{padding: '8px 0', borderBottom: '1px solid var(--ln)', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <span style={{fontSize: 14}}>{f.label}</span>
        <span style={{fontSize: 13, color: '#2fd1a8'}}>
          {isUnlimited ? (
            <><Check size={14} style={{verticalAlign: 'middle', marginRight: 4}} />Номаҳдуд</>
          ) : (
            `${u}/${lim} ${periodText}`
          )}
        </span>
      </li>
    )
  }

  return (
    <div className="page" style={{maxWidth: 900}}>
      <Head t="Тарифҳо" sub="Имкониятҳои худро васеъ кунед" />

      <div style={{textAlign: 'center', padding: '20px 0', marginBottom: 20}}>
        <div className="mu sm">Тарифи ҷории шумо</div>
        <h2 style={{margin: '8px 0 0', fontFamily: 'var(--serif)', fontSize: 28}}>
          {isPremium ? 'Премиум' : 'Ройгон'}
        </h2>
        {isPremium && s.planExpires && (
          <div className="mu" style={{marginTop: 4}}>
            То {new Date(s.planExpires).toLocaleDateString('tg-TJ')}
          </div>
        )}
      </div>

      <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, marginBottom: 32}}>
        {/* Ройгон */}
        <div className="card" style={{border: isPremium ? '2px solid #ffffff20' : '2px solid var(--warm)', position: 'relative'}}>
          {!isPremium && <div style={{position: 'absolute', top: 12, right: 12}}><span className="badge g">Ҷорӣ</span></div>}
          <div style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16}}>
            <div style={{width: 48, height: 48, borderRadius: '50%', background: '#ffffff14', display: 'grid', placeItems: 'center'}}>
              <Zap size={24} color="#f2b84b" />
            </div>
            <div>
              <h3 style={{margin: 0, fontSize: 20}}>Ройгон</h3>
              <div className="mu sm">Барои оғоз</div>
            </div>
          </div>
          <div style={{fontSize: 36, fontWeight: 800, fontFamily: 'var(--serif)', marginBottom: 16}}>
            0 <span style={{fontSize: 16, opacity: 0.7}}>сомонӣ/моҳ</span>
          </div>
          <ul style={{listStyle: 'none', padding: 0, margin: 0}}>
            {FEATURES.map(f => renderFeatureRow(f, 'free', isPremium))}
          </ul>
        </div>

        {/* Премиум */}
        <div className="card" style={{border: isPremium ? '2px solid var(--warm)' : '2px solid #ffffff20', position: 'relative', background: 'linear-gradient(135deg, #f2b84b10, #ee6a5810)'}}>
          {isPremium && <div style={{position: 'absolute', top: 12, right: 12}}><span className="badge g">Фаъол</span></div>}
          <div style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16}}>
            <div style={{width: 48, height: 48, borderRadius: '50%', background: 'linear-gradient(135deg, #f2b84b, #ee6a58)', display: 'grid', placeItems: 'center'}}>
              <Crown size={24} color="#fff" />
            </div>
            <div>
              <h3 style={{margin: 0, fontSize: 20}}>Премиум</h3>
              <div className="mu sm">Барои касбҳо</div>
            </div>
          </div>
          <div style={{fontSize: 36, fontWeight: 800, fontFamily: 'var(--serif)', marginBottom: 16}}>
            29 <span style={{fontSize: 16, opacity: 0.7}}>сомонӣ/моҳ</span>
          </div>
          <ul style={{listStyle: 'none', padding: 0, margin: 0}}>
            {FEATURES.map(f => renderFeatureRow(f, 'premium', false))}
          </ul>
          {!isPremium && (
            <button className="btn lg block press" style={{marginTop: 20, background: '#ffffff20', color: '#fff', cursor: 'not-allowed'}} disabled>
              Ба зудӣ дастрас мешавад
            </button>
          )}
        </div>
      </div>

      <div className="card" style={{maxWidth: 500, margin: '0 auto'}}>
        <h3 style={{margin: '0 0 12px', textAlign: 'center'}}>Коди тахфиф</h3>
        <p className="mu sm" style={{textAlign: 'center', margin: '0 0 16px'}}>
          Агар шумо коди тахфиф дошта бошед, онро ворид кунед
        </p>
        <div style={{display: 'flex', gap: 8}}>
          <input
            style={{margin: 0, flex: 1, textTransform: 'uppercase'}}
            placeholder="КОДИ ТАХФИФ"
            value={promo}
            onChange={e => setPromo(e.target.value.toUpperCase())}
            onKeyDown={e => e.key === 'Enter' && applyPromo()}
            disabled={busy}
          />
          <button className="btn warm press" onClick={applyPromo} disabled={busy || !promo.trim()}>
            {busy ? '...' : 'Истифода'}
          </button>
        </div>
        {msg && (
          <div style={{marginTop: 12, padding: 10, borderRadius: 8, background: msg.includes('✅') ? '#2fd1a820' : '#ee6a5820', textAlign: 'center', fontSize: 14}}>
            {msg}
          </div>
        )}
      </div>
    </div>
  )
}
