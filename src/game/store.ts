import { create } from 'zustand'
import { drill, eventById, gateById, gates } from './data'

export type Phase = 'intro' | 'play' | 'challenge' | 'event' | 'debrief'
export interface LedgerRow { gate: string; lens: string; text: string; time: string }

const BEST_KEY = 'aurora:drill:best'
const SETTINGS_KEY = 'aurora:drill:settings'
interface Settings { textOnly: boolean; low: boolean }
function readSettings(): Settings {
  try { return { textOnly: false, low: false, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') } } catch { return { textOnly: false, low: false } }
}
export interface Best { score: number; trust: number; date: string }
export function readBest(): Best | null {
  try { return JSON.parse(localStorage.getItem(BEST_KEY) || 'null') } catch { return null }
}

export const clock = (minutes: number) => {
  const t = 3 * 60 + minutes
  return `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
}

interface DrillState {
  phase: Phase
  gateIndex: number
  results: Record<string, { wrong: number }>
  ledger: LedgerRow[]
  trust: number
  tokens: number
  minutes: number
  activeGate: string | null
  stepIndex: number
  activeEvent: string | null
  seenEvents: string[]
  near: string | null
  hintText: string | null
  lastStop: number | null
  settings: Settings
  begin: () => void
  openGate: (id: string) => void
  leaveGate: () => void
  wrong: (amount?: number) => void
  nextStep: () => void
  recordStop: (seconds: number) => void
  completeGate: () => void
  finishEvent: () => void
  hint: () => void
  clearHint: () => void
  reset: () => void
  setSetting: <K extends keyof Settings>(k: K, v: Settings[K]) => void
}

const fresh = () => ({
  phase: 'intro' as Phase, gateIndex: 0, results: {}, ledger: [] as LedgerRow[], trust: 100, tokens: 100, minutes: 0,
  activeGate: null, stepIndex: 0, activeEvent: null, seenEvents: [] as string[], near: null, hintText: null, lastStop: null,
})

export const useDrill = create<DrillState>((set, get) => ({
  ...fresh(),
  settings: readSettings(),

  begin: () => set({ phase: 'event', activeEvent: 'prompt', stepIndex: 0 }),
  openGate: (id) => {
    const s = get()
    set({ phase: 'challenge', activeGate: id, stepIndex: s.activeGate === id ? s.stepIndex : 0, hintText: null })
  },
  leaveGate: () => set({ phase: 'play' }),
  wrong: (amount = 6) => {
    const s = get()
    const gate = s.phase === 'challenge' ? s.activeGate : null
    const results = { ...s.results }
    if (gate) results[gate] = { wrong: (results[gate]?.wrong ?? 0) + 1 }
    // when attention is spent, mistakes cost more
    const extra = s.tokens <= 0 ? 4 : 0
    set({ results, trust: Math.max(0, s.trust - amount - extra), tokens: Math.max(0, s.tokens - 2) })
  },
  nextStep: () => set((s) => ({ stepIndex: s.stepIndex + 1, minutes: s.minutes + 3 })),
  recordStop: (seconds) => set({ lastStop: seconds }),
  completeGate: () => {
    const s = get()
    const g = gateById(s.activeGate)
    if (!g) return
    const text = g.evidence + (g.id === 'agents' && s.lastStop != null ? ` Stop took ${s.lastStop.toFixed(1)} s.` : '')
    const row: LedgerRow = { gate: g.id, lens: g.lens, text, time: clock(s.minutes) }
    const gateIndex = s.gateIndex + 1
    const results = { ...s.results, [g.id]: { wrong: s.results[g.id]?.wrong ?? 0 } }
    const base = { ledger: [...s.ledger, row], gateIndex, results, activeGate: null, stepIndex: 0 }
    const next = drill.events.find((e) => e.trigger === `after:${g.id}` && !s.seenEvents.includes(e.id))
    if (next) set({ ...base, phase: 'event', activeEvent: next.id })
    else if (gateIndex >= gates.length) set({ ...base, phase: 'debrief' })
    else set({ ...base, phase: 'play' })
  },
  finishEvent: () => {
    const s = get()
    const id = s.activeEvent
    if (!id) return
    const seen = [...s.seenEvents, id]
    const done = s.gateIndex >= gates.length
    set({ seenEvents: seen, activeEvent: null, stepIndex: 0, minutes: s.minutes + 5, phase: done ? 'debrief' : 'play' })
  },
  hint: () => {
    const s = get()
    const g = gates[Math.min(s.gateIndex, gates.length - 1)]
    set({ tokens: Math.max(0, s.tokens - 5), hintText: `${g.lens}: ${g.hint}` })
  },
  clearHint: () => set({ hintText: null }),
  reset: () => set({ ...fresh() }),
  setSetting: (k, v) => {
    const settings = { ...get().settings, [k]: v }
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)) } catch { /* private mode */ }
    set({ settings })
  },
}))

export const gateScore = (wrong: number | undefined) => (wrong === undefined ? 0 : wrong === 0 ? 2 : 1)
export const totalScore = (results: Record<string, { wrong: number }>) =>
  gates.reduce((n, g) => n + gateScore(results[g.id]?.wrong), 0)

export function saveBest(score: number, trust: number) {
  const prev = readBest()
  if (!prev || score > prev.score || (score === prev.score && trust > prev.trust)) {
    try { localStorage.setItem(BEST_KEY, JSON.stringify({ score, trust, date: new Date().toISOString().slice(0, 10) })) } catch { /* ignore */ }
  }
}
export { eventById }
