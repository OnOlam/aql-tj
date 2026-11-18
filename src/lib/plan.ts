import {useS} from '../store'

export type PlanId = 'free' | 'premium'
export type Period = 'day' | 'week' | 'total'
export type Feature = 'ai' | 'people' | 'notes' | 'tasks' | 'know' | 'library'

export interface Plan {
  name: string; price: number
  aiN: number; aiPeriod: Period
  peopleN: number; peoplePeriod: Period
  notesN: number; notesPeriod: Period
  tasksN: number; tasksPeriod: Period
  knowN: number; knowPeriod: Period
  libraryN: number; libraryPeriod: Period
}

export const DEFAULTS: Record<PlanId, Plan> = {
  free: {name:'Ройгон',price:0,aiN:5,aiPeriod:'day',peopleN:50,peoplePeriod:'total',
         notesN:5,notesPeriod:'day',tasksN:10,tasksPeriod:'day',
         knowN:10,knowPeriod:'week',libraryN:0,libraryPeriod:'total'},
  premium: {name:'Премиум',price:29,aiN:100,aiPeriod:'day',peopleN:500,peoplePeriod:'total',
            notesN:50,notesPeriod:'day',tasksN:-1,tasksPeriod:'day',
            knowN:-1,knowPeriod:'week',libraryN:-1,libraryPeriod:'total'},
}

export const currentPlan = (): Plan => {
  const s = useS.getState()
  const isPremium = s.plan === 'premium' && (!s.planExpires || s.planExpires > Date.now())
  return isPremium ? DEFAULTS.premium : DEFAULTS.free
}

const dayKey = (): string => {
  const d = new Date(Date.now() - new Date().getTimezoneOffset()*6e4)
  return d.toISOString().slice(0,10)
}

const weekKey = (): string => {
  const d = new Date(Date.now() - new Date().getTimezoneOffset()*6e4)
  const onejan = new Date(d.getFullYear(),0,1)
  const week = Math.ceil(((+d - +onejan)/86400000 + onejan.getDay()+1)/7)
  return `${d.getFullYear()}-W${String(week).padStart(2,'0')}`
}

const periodKey = (p: Period): string => p==='day' ? dayKey() : p==='week' ? weekKey() : 'total'

const usageKey = (f: Feature): string => {
  const plan = currentPlan() as any
  const owner = useS.getState().owner || 'anon'
  return `usage-${owner}-${f}-${periodKey(plan[`${f}Period`])}`
}

export const used = (f: Feature): number => {
  const s = useS.getState()
  switch (f) {
    case 'people':
      return s.people?.length || 0
    case 'notes': {
      const today = dayKey()
      return s.notes?.filter((n: any) => n.date === today).length || 0
    }
    case 'tasks': {
      const today = dayKey()
      return s.tasks?.filter((x: any) => x.date === today).length || 0
    }
    case 'know': {
      const now = new Date(Date.now() - new Date().getTimezoneOffset()*6e4)
      const weekStart = new Date(now)
      weekStart.setDate(now.getDate() - now.getDay())
      const weekStartStr = weekStart.toISOString().slice(0,10)
      return s.knowledge?.filter((k: any) => k.date >= weekStartStr).length || 0
    }
    case 'library':
      return s.books?.length || 0
    case 'ai':
      return Number(localStorage.getItem(usageKey(f)) || '0')
    default:
      return 0
  }
}

export const limitOf = (f: Feature): number => {
  const plan = currentPlan() as any
  return plan[`${f}N`]
}

export const remaining = (f: Feature): number => {
  const n = limitOf(f)
  if (n < 0) return -1
  return Math.max(0, n - used(f))
}

export const isBlocked = (f: Feature): boolean => remaining(f) === 0

export const incrementUsage = (f: Feature): void => {
  localStorage.setItem(usageKey(f), String(used(f)+1))
}
