import {useEffect, useState} from 'react'
import {useS} from '../store'

// Tariflar (plans kolleksiyasidan o'qiladi, keyin cache)
export type PlanId = 'free' | 'premium'
export type Period = 'day' | 'week' | 'total'
export type Feature = 'ai' | 'people' | 'notes' | 'tasks' | 'know' | 'library'

export interface Plan {
  name: string
  price: number
  aiN: number; aiPeriod: Period
  peopleN: number; peoplePeriod: Period
  notesN: number; notesPeriod: Period
  tasksN: number; tasksPeriod: Period
  knowN: number; knowPeriod: Period
  libraryN: number; libraryPeriod: Period
}

// Default plans (agar Firestore'dan o'qib bo'lmasa)
const DEFAULTS: Record<PlanId, Plan> = {
  free: {name:'Ройгон',price:0,aiN:5,aiPeriod:'day',peopleN:50,peoplePeriod:'total',
         notesN:5,notesPeriod:'day',tasksN:10,tasksPeriod:'day',
         knowN:10,knowPeriod:'week',libraryN:0,libraryPeriod:'total'},
  premium: {name:'Премиум',price:29,aiN:100,aiPeriod:'day',peopleN:500,peoplePeriod:'total',
            notesN:50,notesPeriod:'day',tasksN:-1,tasksPeriod:'day',
            knowN:-1,knowPeriod:'week',libraryN:-1,libraryPeriod:'total'},
}

// Hozirgi foydalanuvchining tarifi (hozircha har doim free, keyin entitlements'dan o'qiladi)
export const currentPlan = (): Plan => DEFAULTS.free

// Davr kaliti: day=2026-11-17, week=2026-W47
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

// Hisoblagich kaliti
const usageKey = (f: Feature): string => {
  const plan = currentPlan()
  const period = (plan as any)[`${f}Period`] as Period
  return `usage-${f}-${periodKey(period)}`
}

// Qancha ishlatildi
export const used = (f: Feature): number => {
  const k = usageKey(f)
  return Number(localStorage.getItem(k) || '0')
}

// Qancha qoldi (-1 = cheksiz)
export const remaining = (f: Feature): number => {
  const plan = currentPlan()
  const n = (plan as any)[`${f}N`] as number
  if (n < 0) return -1 // cheksiz
  return Math.max(0, n - used(f))
}

// Limit tugadimi?
export const isBlocked = (f: Feature): boolean => remaining(f) === 0

// Ishlatishni qayd etish
export const incrementUsage = (f: Feature): number => {
  const k = usageKey(f)
  const n = used(f) + 1
  localStorage.setItem(k, String(n))
  return n
}

// React hook — qayta render uchun
export const useRemaining = (f: Feature): number => {
  const [r, setR] = useState(remaining(f))
  useEffect(() => {
    const id = setInterval(() => setR(remaining(f)), 1000)
    return () => clearInterval(id)
  }, [f])
  return r
}
