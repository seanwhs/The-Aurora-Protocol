import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, RotateCcw, Undo2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { AllocateStep, ChoiceStep, ClassifyStep, OrderStep, ReactionStep } from './types'

export interface StepProps<T> { step: T; onWrong: () => void; onSolved: (info?: { seconds?: number }) => void }

const Note = ({ tone, children }: { tone: 'bad' | 'good' | 'info'; children: React.ReactNode }) => (
  <p role="status" className={cn('rounded-xl border-2 p-3 text-base', tone === 'bad' && 'border-stop bg-stop-soft', tone === 'good' && 'border-go bg-go-soft', tone === 'info' && 'bg-muted')}>{children}</p>
)

// ───────── choice (single or select-all) ─────────
export function ChoiceStepView({ step, onWrong, onSolved }: StepProps<ChoiceStep>) {
  const [picked, setPicked] = useState<number[]>([])
  const [wrongIdx, setWrongIdx] = useState<number[]>([])
  const [msg, setMsg] = useState<{ tone: 'bad' | 'good'; text: string } | null>(null)
  const [solved, setSolved] = useState(false)

  const clickSingle = (i: number) => {
    if (solved || wrongIdx.includes(i)) return
    const o = step.options[i]
    if (o.correct) { setPicked([i]); setSolved(true); setMsg({ tone: 'good', text: o.why }); onSolved() }
    else { setWrongIdx((w) => [...w, i]); setMsg({ tone: 'bad', text: o.why }); onWrong() }
  }
  const toggle = (i: number) => { if (!solved) setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i])) }
  const check = () => {
    const should = step.options.map((o, i) => (o.correct ? i : -1)).filter((i) => i >= 0)
    const missed = should.filter((i) => !picked.includes(i))
    const extra = picked.filter((i) => !should.includes(i))
    if (!missed.length && !extra.length) { setSolved(true); setMsg({ tone: 'good', text: 'Exactly right. Every one of those must come out.' }); onSolved(); return }
    const parts = [] as string[]
    if (missed.length) parts.push(`You missed ${missed.length}.`)
    extra.forEach((i) => parts.push(`“${step.options[i].label}”: ${step.options[i].why}`))
    setMsg({ tone: 'bad', text: parts.join(' ') })
    onWrong()
  }

  return (
    <div className="space-y-3">
      {step.multi && <p className="text-muted-foreground text-sm font-semibold">Select all that apply, then press Check.</p>}
      <ul className="space-y-2">
        {step.options.map((o, i) => {
          const on = picked.includes(i)
          const bad = wrongIdx.includes(i)
          const good = solved && o.correct && (step.multi ? on : on)
          return (
            <li key={o.label}>
              <button type="button" aria-pressed={step.multi ? on : undefined} disabled={solved || bad}
                onClick={() => (step.multi ? toggle(i) : clickSingle(i))}
                className={cn('flex w-full items-start gap-3 rounded-xl border-2 p-3.5 text-left text-base font-medium transition-colors cursor-pointer disabled:cursor-default',
                  good ? 'border-go bg-go-soft' : bad ? 'border-stop bg-stop-soft opacity-80' : on ? 'border-primary bg-accent' : 'bg-card hover:bg-accent hover:border-primary')}>
                <span aria-hidden className={cn('mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2', step.multi && 'rounded-md', (on || good) && 'bg-primary text-primary-foreground border-primary')}>
                  {good ? <Check className="size-3.5" /> : bad ? <X className="size-3.5" /> : on ? <Check className="size-3.5" /> : null}
                </span>
                <span>{o.label}</span>
              </button>
            </li>
          )
        })}
      </ul>
      {step.multi && !solved && <Button onClick={check} disabled={!picked.length}>Check</Button>}
      {msg && <Note tone={msg.tone}>{msg.text}</Note>}
    </div>
  )
}

// ───────── classify into two columns ─────────
export function ClassifyStepView({ step, onWrong, onSolved }: StepProps<ClassifyStep>) {
  const [a, setA] = useState<(0 | 1 | null)[]>(step.items.map(() => null))
  const [checked, setChecked] = useState(false)
  const [solved, setSolved] = useState(false)
  const wrongSet = checked ? step.items.map((it, i) => a[i] !== it.answer) : []
  const check = () => {
    const bad = step.items.some((it, i) => a[i] !== it.answer)
    setChecked(true)
    if (bad) onWrong()
    else { setSolved(true); onSolved() }
  }
  return (
    <div className="space-y-3">
      <ul className="space-y-3">
        {step.items.map((it, i) => (
          <li key={it.text} className={cn('rounded-xl border-2 p-3', checked && (wrongSet[i] ? 'border-stop bg-stop-soft' : 'border-go bg-go-soft'))}>
            <p className="mb-2 text-base font-medium">{it.text}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {step.categories.map((c, ci) => (
                <button key={c} type="button" aria-pressed={a[i] === ci} disabled={solved}
                  onClick={() => { setA((x) => x.map((v, k) => (k === i ? (ci as 0 | 1) : v))); setChecked(false) }}
                  className={cn('min-h-11 rounded-lg border-2 px-3 text-sm font-semibold transition-colors cursor-pointer', a[i] === ci ? 'border-primary bg-primary text-primary-foreground' : 'border-input bg-card hover:bg-accent')}>
                  {c}
                </button>
              ))}
            </div>
            {checked && wrongSet[i] && <p className="mt-2 text-sm">{it.why}</p>}
          </li>
        ))}
      </ul>
      {!solved && <Button onClick={check} disabled={a.some((v) => v === null)}>Check</Button>}
      {solved && <Note tone="good">All sorted correctly.</Note>}
      {checked && !solved && <Note tone="bad">Some are in the wrong column. Fix the highlighted ones and check again.</Note>}
    </div>
  )
}

// ───────── tap into order ─────────
function seeded<T>(arr: T[]): T[] {
  const a = arr.map((v, i) => [v, i] as const); let s = 7
  for (let i = a.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345) & 0x7fffffff; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]] }
  const out = a.map(([v]) => v)
  // make sure it is not already in order
  return out.every((v, i) => v === arr[i]) ? [...out].reverse() : out
}
export function OrderStepView({ step, onWrong, onSolved }: StepProps<OrderStep>) {
  const pool = useMemo(() => seeded(step.items), [step.items])
  const [chosen, setChosen] = useState<string[]>([])
  const [msg, setMsg] = useState<string | null>(null)
  const [solved, setSolved] = useState(false)
  const add = (t: string) => {
    if (solved || chosen.includes(t)) return
    const next = [...chosen, t]
    setChosen(next); setMsg(null)
    if (next.length === step.items.length) {
      const bad = next.findIndex((v, i) => v !== step.items[i])
      if (bad === -1) { setSolved(true); onSolved() }
      else { setMsg(`Not quite. Step ${bad + 1} is not “${next[bad]}”. Try again.`); onWrong(); setTimeout(() => setChosen([]), 700) }
    }
  }
  return (
    <div className="space-y-3">
      <ol className="bg-muted min-h-14 space-y-1.5 rounded-xl border-2 border-dashed p-3" aria-label="Your order">
        {chosen.length === 0 && <li className="text-muted-foreground">Tap the steps below in order…</li>}
        {chosen.map((c, i) => <li key={c} className="bg-card rounded-lg border-2 px-3 py-2 font-semibold"><span className="text-muted-foreground mr-2">{i + 1}.</span>{c}</li>)}
      </ol>
      <div className="flex flex-wrap gap-2">
        {pool.map((t) => (
          <button key={t} type="button" disabled={chosen.includes(t) || solved} onClick={() => add(t)}
            className="bg-card hover:bg-accent min-h-11 rounded-lg border-2 px-4 font-semibold transition-colors cursor-pointer disabled:opacity-40">{t}</button>
        ))}
      </div>
      {!solved && <Button variant="ghost" size="sm" onClick={() => setChosen((c) => c.slice(0, -1))} disabled={!chosen.length}><Undo2 /> Undo</Button>}
      {msg && <Note tone="bad">{msg}</Note>}
      {solved && <Note tone="good">That is the loop.</Note>}
    </div>
  )
}

// ───────── allocate a budget ─────────
export function AllocateStepView({ step, onWrong, onSolved }: StepProps<AllocateStep>) {
  const [v, setV] = useState<Record<string, number>>(Object.fromEntries(step.queues.map((q) => [q.id, 0])))
  const [problems, setProblems] = useState<string[]>([])
  const [solved, setSolved] = useState(false)
  const used = Object.values(v).reduce((a, b) => a + b, 0)
  const left = step.total - used
  const bump = (id: string, d: number) => setV((x) => ({ ...x, [id]: Math.max(0, Math.min(step.total, x[id] + d)) }))
  const check = () => {
    const p: string[] = []
    if (left !== 0) p.push(`Spend all ${step.total} tokens (${left} left).`)
    step.queues.forEach((q) => {
      if (v[q.id] < q.min) p.push(`${q.name} needs at least ${q.min} tokens.`)
      if (v[q.id] > q.max) p.push(`${q.name} is fenced at ${q.max} tokens.`)
    })
    setProblems(p)
    if (p.length) onWrong(); else { setSolved(true); onSolved() }
  }
  return (
    <div className="space-y-3">
      <ul className="space-y-2">
        {step.queues.map((q) => (
          <li key={q.id} className="bg-card flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 p-3">
            <div className="min-w-0"><p className="font-bold">{q.name}</p><p className="text-muted-foreground text-sm">{q.note}</p></div>
            <div className="flex items-center gap-2">
              <Button size="icon" variant="outline" aria-label={`Less for ${q.name}`} disabled={solved} onClick={() => bump(q.id, -step.step)}>−</Button>
              <span className="font-display w-12 text-center text-2xl font-black" aria-live="polite">{v[q.id]}</span>
              <Button size="icon" variant="outline" aria-label={`More for ${q.name}`} disabled={solved || left <= 0} onClick={() => bump(q.id, step.step)}>+</Button>
            </div>
          </li>
        ))}
      </ul>
      <p className="font-semibold">Tokens left: <span className={cn(left === 0 ? 'text-go' : '')}>{left}</span> of {step.total}</p>
      <ul className="text-muted-foreground list-disc pl-5 text-sm">{step.rules.map((r) => <li key={r}>{r}</li>)}</ul>
      {!solved && <Button onClick={check}>Check the budget</Button>}
      {problems.length > 0 && !solved && <Note tone="bad">{problems.join(' ')}</Note>}
      {solved && <Note tone="good">Budget accepted: the quiet queue is protected and the loud ones are fenced.</Note>}
    </div>
  )
}

// ───────── reaction: the stop drill ─────────
export function ReactionStepView({ step, onWrong, onSolved }: StepProps<ReactionStep>) {
  const [phase, setPhase] = useState<'idle' | 'wait' | 'go' | 'done' | 'late'>('idle')
  const [elapsed, setElapsed] = useState(0)
  const [final, setFinal] = useState(0)
  const t0 = useRef(0)
  const timers = useRef<number[]>([])
  const clear = () => { timers.current.forEach((t) => window.clearTimeout(t)); timers.current = [] }
  useEffect(() => clear, [])

  const start = () => {
    clear(); setElapsed(0); setPhase('wait')
    timers.current.push(window.setTimeout(() => {
      t0.current = performance.now(); setPhase('go')
      const tick = () => {
        const e = (performance.now() - t0.current) / 1000
        setElapsed(e)
        if (e > step.limit) { setFinal(e); setPhase('late'); onWrong() } else timers.current.push(window.setTimeout(tick, 80))
      }
      tick()
    }, 1500 + Math.random() * 2000))
  }
  const stop = () => {
    clear()
    const e = (performance.now() - t0.current) / 1000
    setFinal(e); setPhase('done'); onSolved({ seconds: e })
  }
  return (
    <div className="space-y-4 text-center">
      <div className={cn('grid min-h-52 place-items-center rounded-2xl border-2 p-4', phase === 'go' ? 'border-stop bg-stop-soft' : 'bg-muted')}>
        {phase === 'idle' && <Button size="lg" onClick={start}>Start the drill</Button>}
        {phase === 'wait' && <p className="font-display text-2xl font-bold">Stand by…</p>}
        {phase === 'go' && (
          <div className="space-y-3">
            <p className="font-display text-xl font-bold">ALARM: stop the chain</p>
            <Button size="lg" variant="stop" className="h-20 px-12 text-3xl" onClick={stop} autoFocus>STOP</Button>
            <p className="text-muted-foreground font-mono text-lg" aria-live="off">{elapsed.toFixed(1)} s</p>
          </div>
        )}
        {phase === 'done' && (
          <div className="space-y-1">
            <p className="font-display text-4xl font-black text-go">{final.toFixed(1)} s</p>
            <p>{final <= step.goal ? 'Under four seconds. Boring, and boring is the goal.' : 'Inside the nine-second budget. Keep drilling until four seconds feels slow.'}</p>
          </div>
        )}
        {phase === 'late' && (
          <div className="space-y-3">
            <p className="font-display text-3xl font-black text-stop">More than {step.limit} s</p>
            <p>That is the finding: tomorrow’s work. Try again.</p>
            <Button onClick={start}><RotateCcw /> Try again</Button>
          </div>
        )}
      </div>
    </div>
  )
}
