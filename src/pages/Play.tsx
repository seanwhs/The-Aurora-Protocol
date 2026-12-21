import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Check, Clock, Gauge, Lightbulb, Lock, NotebookPen, RotateCcw, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Challenge } from '@/game/Challenge'
import { Debrief } from '@/game/Debrief'
import { drill, gates } from '@/game/data'
import { GameStage, hasWebGL } from '@/game/GameStage'
import { Joystick } from '@/game/Joystick'
import { clock, gateScore, readBest, useDrill } from '@/game/store'
import { useTitle } from '@/lib/useTitle'
import { cn } from '@/lib/utils'

function useMedia(q: string) {
  const [m, setM] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches)
  useEffect(() => {
    const mm = window.matchMedia(q)
    const on = () => setM(mm.matches)
    mm.addEventListener('change', on)
    return () => mm.removeEventListener('change', on)
  }, [q])
  return m
}

function Hud({ compact = false }: { compact?: boolean }) {
  const { minutes, trust, tokens, ledger, gateIndex, hint } = useDrill()
  const Stat = ({ Icon, label, value, tone }: { Icon: typeof Clock; label: string; value: string; tone?: string }) => (
    <div className="flex items-center gap-2">
      <Icon aria-hidden className="size-4 shrink-0 opacity-80" />
      <span className="sr-only">{label}</span>
      <span className={cn('font-mono text-sm font-bold sm:text-base', tone)}>{value}</span>
      <span aria-hidden className="hidden text-xs opacity-70 lg:inline">{label}</span>
    </div>
  )
  return (
    <div className={cn('flex flex-wrap items-center gap-x-5 gap-y-1 rounded-xl border-2 px-4 py-2', compact ? 'bg-card' : 'bg-background/85 backdrop-blur')}>
      <Stat Icon={Clock} label="night clock" value={clock(minutes)} />
      <Stat Icon={ShieldCheck} label="trust" value={`${trust}`} tone={trust < 70 ? 'text-stop' : ''} />
      <Stat Icon={Gauge} label="attention" value={`${tokens}`} tone={tokens <= 10 ? 'text-stop' : ''} />
      <Stat Icon={NotebookPen} label="ledger rows" value={`${ledger.length}`} />
      <span className="text-sm font-semibold" aria-label={`${gateIndex} of ${gates.length} gates done`}>Gate {Math.min(gateIndex + 1, gates.length)}/{gates.length}</span>
      <Button size="sm" variant="outline" onClick={hint} className="ml-auto"><Lightbulb /> Hint (−5)</Button>
    </div>
  )
}

export default function Play() {
  useTitle('The Drill Night')
  const reduce = useMedia('(prefers-reduced-motion: reduce)')
  const coarse = useMedia('(pointer: coarse)')
  const [webgl] = useState(hasWebGL)
  const { phase, gateIndex, results, near, hintText, ledger, settings, begin, openGate, setSetting, reset, clearHint } = useDrill()
  const show3D = webgl && !settings.textOnly
  const best = useMemo(readBest, [phase])
  const nearGate = gates.find((g) => g.id === near)
  const nearIndex = nearGate ? gates.indexOf(nearGate) : -1
  const canEnter = phase === 'play' && nearGate && nearIndex === gateIndex
  const [toast, setToast] = useState<string | null>(null)

  // E / Enter opens the gate you are standing at
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /INPUT|TEXTAREA|SELECT|BUTTON|A/.test(e.target.tagName)) return
      if ((e.key === 'e' || e.key === 'E' || e.key === 'Enter') && canEnter && nearGate) openGate(nearGate.id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [canEnter, nearGate, openGate])

  // announce each new ledger row
  useEffect(() => {
    if (!ledger.length) return
    const r = ledger[ledger.length - 1]
    setToast(`Ledger row appended (${r.lens}). Owner first; expiry blank until a human signs.`)
    const t = setTimeout(() => setToast(null), 4500)
    return () => clearTimeout(t)
  }, [ledger.length])

  const active = gates[Math.min(gateIndex, gates.length - 1)]

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <header className="max-w-3xl space-y-3">
        <h1 className="font-display text-4xl font-black sm:text-5xl">The Drill Night</h1>
        <p className="text-lg">
          A walkable full-stack drill. It is 3 a.m., one vague prompt is in the queue, and ten gates stand between it and a house you can own. Walk the kopitiam, run each gate in order, and keep what you can prove.
        </p>
      </header>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button variant={settings.textOnly ? 'default' : 'outline'} size="sm" aria-pressed={settings.textOnly} onClick={() => setSetting('textOnly', !settings.textOnly)}>Text-only mode</Button>
        {show3D && <Button variant={settings.low ? 'default' : 'outline'} size="sm" aria-pressed={settings.low} onClick={() => setSetting('low', !settings.low)}>Low graphics</Button>}
        {phase !== 'intro' && <Button variant="ghost" size="sm" onClick={reset}><RotateCcw /> Restart</Button>}
        {!webgl && <span className="text-muted-foreground">3D is not available on this device, so the drill runs as text.</span>}
        {best && <span className="text-muted-foreground ml-auto text-sm">Best here: {best.score}/{gates.length * 2}</span>}
      </div>

      {phase !== 'debrief' && (
        <>
          {show3D ? (
            <div className="bg-card relative mt-4 h-[min(66vh,38rem)] min-h-96 overflow-hidden rounded-2xl border-2">
              <GameStage reduce={reduce} low={settings.low} onFail={() => setSetting('textOnly', true)} />
              {phase !== 'intro' && <div className="pointer-events-none absolute inset-x-3 top-3"><div className="pointer-events-auto"><Hud /></div></div>}

              {phase === 'play' && nearGate && (
                <div className="pointer-events-none absolute inset-x-0 bottom-5 flex justify-center px-3">
                  <div className="pointer-events-auto">
                    {canEnter ? (
                      <Button size="lg" onClick={() => openGate(nearGate.id)} className="shadow-xl">Enter gate {nearIndex + 1}: {nearGate.lens} <kbd className="ml-1 rounded border px-1.5 text-xs">E</kbd></Button>
                    ) : nearIndex < gateIndex ? (
                      <p className="bg-card rounded-xl border-2 px-4 py-2 font-semibold shadow"><Check className="mr-1 inline size-4 text-go" /> Gate {nearIndex + 1} is done</p>
                    ) : (
                      <p className="bg-card rounded-xl border-2 px-4 py-2 font-semibold shadow"><Lock className="mr-1 inline size-4" /> Locked. Finish gate {gateIndex + 1} ({active.lens}) first.</p>
                    )}
                  </div>
                </div>
              )}
              {phase === 'play' && coarse && <div className="absolute bottom-4 left-4"><Joystick /></div>}
              {hintText && (
                <div role="status" className="absolute top-16 right-3 left-3 sm:left-auto sm:max-w-sm">
                  <div className="bg-pause-soft border-pause rounded-xl border-2 p-3 text-sm shadow-lg">
                    <p><strong>Margin note.</strong> {hintText}</p>
                    <button type="button" className="text-link mt-1 text-sm font-bold underline" onClick={clearHint}>Dismiss</button>
                  </div>
                </div>
              )}
              {toast && <p role="status" className="bg-go-soft border-go absolute bottom-20 left-1/2 w-[min(32rem,92%)] -translate-x-1/2 rounded-xl border-2 px-4 py-2 text-center text-sm font-semibold shadow-lg sm:bottom-16">{toast}</p>}
              {phase === 'intro' && (
                <div className="absolute inset-0 grid place-items-center bg-black/55 p-4">
                  <div className="bg-background max-w-lg space-y-4 rounded-2xl border-2 p-6 sm:p-8">
                    <p className="text-muted-foreground text-xs font-bold tracking-[0.2em] uppercase">03:00 · Marina Bay</p>
                    <h2 className="font-display text-3xl font-black">{drill.intro.title}</h2>
                    <p className="text-lg">{drill.intro.text}</p>
                    <p className="text-muted-foreground text-sm">Walk with <kbd className="rounded border px-1">W</kbd><kbd className="rounded border px-1">A</kbd><kbd className="rounded border px-1">S</kbd><kbd className="rounded border px-1">D</kbd> or the arrow keys, click or tap the floor to walk there, and press <kbd className="rounded border px-1">E</kbd> at a glowing gate.</p>
                    <Button size="lg" onClick={begin}>Begin the night <ArrowRight /></Button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {phase === 'intro' ? (
                <div className="bg-card max-w-2xl space-y-4 rounded-2xl border-2 p-6 sm:p-8">
                  <p className="text-muted-foreground text-xs font-bold tracking-[0.2em] uppercase">03:00 · Marina Bay</p>
                  <h2 className="font-display text-3xl font-black">{drill.intro.title}</h2>
                  <p className="text-lg">{drill.intro.text}</p>
                  <Button size="lg" onClick={begin}>Begin the night <ArrowRight /></Button>
                </div>
              ) : <Hud compact />}
              {hintText && <p role="status" className="bg-pause-soft border-pause rounded-xl border-2 p-3"><strong>Margin note.</strong> {hintText} <button type="button" className="text-link ml-2 font-bold underline" onClick={clearHint}>Dismiss</button></p>}
              {toast && <p role="status" className="bg-go-soft border-go rounded-xl border-2 px-4 py-2 font-semibold">{toast}</p>}
            </div>
          )}
          {show3D && <p className="text-muted-foreground mt-3 text-sm">Move: WASD or arrow keys · click or tap the floor to walk · E to enter a glowing gate · the list below does the same without walking.</p>}

          <section className="mt-8" aria-labelledby="gates-h">
            <h2 id="gates-h" className="font-display text-2xl font-extrabold">The ten gates</h2>
            <ol className="mt-4 grid gap-3 grid-cols-[repeat(auto-fill,minmax(17rem,1fr))]">
              {gates.map((g, i) => {
                const state = i < gateIndex ? 'done' : i === gateIndex ? 'active' : 'locked'
                const sc = gateScore(results[g.id]?.wrong)
                return (
                  <li key={g.id} className={cn('bg-card flex flex-col gap-2 rounded-xl border-2 p-4', state === 'active' && 'border-primary', state === 'locked' && 'opacity-70')} style={{ borderLeftColor: g.color, borderLeftWidth: 8 }}>
                    <p className="font-bold">{g.order}. {g.lens} <span className="text-muted-foreground font-medium">· {g.title}</span></p>
                    <p className="text-muted-foreground text-sm">{g.npc}, {g.role.toLowerCase()}</p>
                    {state === 'done' && <p className="text-go text-sm font-bold"><Check className="mr-1 inline size-4" /> Done · {sc}/2</p>}
                    {state === 'locked' && <p className="text-muted-foreground text-sm"><Lock className="mr-1 inline size-4" /> Locked</p>}
                    {state === 'active' && (
                      <Button size="sm" disabled={phase !== 'play'} onClick={() => openGate(g.id)} className="self-start">{show3D ? 'Skip the walk' : 'Enter gate'}</Button>
                    )}
                  </li>
                )
              })}
            </ol>
          </section>
        </>
      )}

      {phase === 'debrief' && <div className="mt-6"><Debrief /></div>}
      <Challenge />
    </div>
  )
}
