import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Check, ClipboardCopy, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { findBySlug, itemPath } from '@/lib/library'
import { siteConfig } from '@/site.config'
import { useTitle } from '@/lib/useTitle'
import { cn } from '@/lib/utils'

const ROWS = [
  { id: 'press', name: 'PRESS', q: 'Pressure named with evidence and assumption marked? Compass held by a name, not a committee?' },
  { id: 'cadres', name: 'CADRES', q: 'Decisions made out loud: consulted, collected, reasoned on the record, reported?' },
  { id: 'ledger', name: 'Boundary Ledger', q: 'Append-only? Owner and expiry on every row? Sneaky case on every control? Boundary Debt counted, one retired per release?' },
  { id: 'prompt', name: 'PROMPT', q: 'Every travelling prompt re-issued as an owned card? Refusals logged, bilingual, helping? Injection fences in place?' },
  { id: 'harness', name: 'HARNESS', q: 'Allowed, denied and sneaky cases written? Oracles observable? Fatigue budget live? Kill path drilled under nine seconds?' },
  { id: 'agents', name: 'AGENTS', q: 'One conductor? Kill chain wired? Handoff gate between summary and instruction? Neighbour rule enforced? Memory expires?' },
  { id: 'route', name: 'ROUTE', q: 'Attention tokened and priced? Queue owners named? Fences between budgets? Storm drilled?' },
  { id: 'reflex', name: 'REFLEX', q: 'Band installed (0.2 to 0.8)? Firewall fails closed with bilingual refusals? Contract typed? Calibration on validation, test frozen? Blind-spot list published? Flywheel braked?' },
  { id: 'home', name: 'HOME', q: 'Fleet in Git? Identity written (UUID, name, IP, disk, owner, expiry)? Cedar at execution time, Owner permanent? Secrets never in the guest? Drain, relocate, restore drilled? Home Debt registered?' },
  { id: 'drills', name: 'The drills', q: '3 a.m. drill run this release? Full-stack drill run this quarter? Notebook lines 1 to 9 still true?' },
]
const LEVELS = [
  { v: 0, label: 'No evidence' },
  { v: 1, label: 'Claimed, not tested' },
  { v: 2, label: 'Demonstrated, with a log' },
]
const KEY = 'aurora:scorecard'
type State = { scores: Record<string, number>; notes: Record<string, string> }

function load(): State {
  try { return { scores: {}, notes: {}, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { return { scores: {}, notes: {} } }
}

export default function Scorecard() {
  useTitle('Nine-lens scorecard')
  const [st, setSt] = useState<State>(load)
  const [copied, setCopied] = useState(false)
  const workbook = findBySlug('book', siteConfig.workbookSlug)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(st)) } catch { /* ignore */ } }, [st])

  const answered = ROWS.filter((r) => st.scores[r.id] !== undefined).length
  const total = useMemo(() => ROWS.reduce((n, r) => n + (st.scores[r.id] ?? 0), 0), [st.scores])
  const band = total >= 15 ? 'Provable: your claims have logs.' : total >= 8 ? 'Building: some lenses are proven, others only claimed.' : 'Early: start with the lens that scored 0, then the drill.'
  const weakest = ROWS.filter((r) => (st.scores[r.id] ?? 0) === 0)

  const copy = async () => {
    const md = ['# Nine-lens scorecard', '', `Total: ${total} / 20`, '', '| Lens | Score | Note |', '|---|---|---|',
      ...ROWS.map((r) => `| ${r.name} | ${st.scores[r.id] ?? '-'} | ${(st.notes[r.id] ?? '').replace(/\|/g, '/')} |`)].join('\n')
    try { await navigator.clipboard.writeText(md); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* ignore */ }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl font-black sm:text-5xl">The nine-lens scorecard</h1>
      <p className="mt-3 max-w-3xl text-lg">
        Score a system you own. <strong>0</strong> means no evidence, <strong>1</strong> means claimed but not tested, and <strong>2</strong> means demonstrated, with a log you can show. The series’ rule: there is no 2 without a test.
      </p>
      <p className="text-muted-foreground mt-2">Your answers stay in this browser. Nothing is sent anywhere.</p>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <ol className="space-y-4">
          {ROWS.map((r, i) => (
            <li key={r.id}>
              <div role="group" aria-labelledby={`row-${r.id}`} className="bg-card rounded-2xl border-2 p-5">
                <p id={`row-${r.id}`} className="font-display text-xl font-bold"><span className="text-muted-foreground mr-2">{i + 1}</span>{r.name}</p>
                <p className="text-muted-foreground mt-1">{r.q}</p>
                <div className="mt-4 grid gap-2 sm:grid-cols-3">
                  {LEVELS.map((lv) => {
                    const on = st.scores[r.id] === lv.v
                    return (
                      <button key={lv.v} type="button" aria-pressed={on} onClick={() => setSt((s) => ({ ...s, scores: { ...s.scores, [r.id]: lv.v } }))}
                        className={cn('flex min-h-12 items-center justify-center gap-2 rounded-lg border-2 px-3 text-center font-semibold transition-colors cursor-pointer',
                          on ? 'border-primary bg-primary text-primary-foreground' : 'border-input bg-card hover:bg-accent')}>
                        {on && <Check className="size-4" />}<span className="font-display text-lg">{lv.v}</span><span className="text-sm">{lv.label}</span>
                      </button>
                    )
                  })}
                </div>
                <label className="mt-3 block text-sm font-semibold" htmlFor={`note-${r.id}`}>Evidence or note</label>
                <input id={`note-${r.id}`} value={st.notes[r.id] ?? ''} onChange={(e) => setSt((s) => ({ ...s, notes: { ...s.notes, [r.id]: e.target.value } }))}
                  placeholder="Where is the test log?" className="border-input bg-background mt-1 h-11 w-full rounded-lg border-2 px-3 text-base" />
              </div>
            </li>
          ))}
        </ol>

        <aside className="space-y-5 lg:sticky lg:top-28" aria-live="polite">
          <div className="bg-card rounded-2xl border-2 p-6">
            <p className="text-muted-foreground font-semibold">Total</p>
            <p className="font-display text-6xl font-black"><span className="text-aurora">{total}</span><span className="text-muted-foreground text-3xl"> / 20</span></p>
            <div className="bg-muted mt-4 h-3 overflow-hidden rounded-full" role="img" aria-label={`${total} out of 20`}>
              <div className="h-full rounded-full bg-[linear-gradient(90deg,var(--aurora-1),var(--aurora-2))] transition-all" style={{ width: `${(total / 20) * 100}%` }} />
            </div>
            <p className="mt-4 text-lg">{answered === 0 ? 'Score a lens to begin.' : band}</p>
            {answered === ROWS.length && weakest.length > 0 && (
              <p className="text-muted-foreground mt-3">Start with: <strong>{weakest.map((w) => w.name).join(', ')}</strong>.</p>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={copy}>{copied ? <Check /> : <ClipboardCopy />} {copied ? 'Copied' : 'Copy as Markdown'}</Button>
            <Button variant="ghost" onClick={() => setSt({ scores: {}, notes: {} })}><RotateCcw /> Clear</Button>
          </div>
          {workbook && <p><Link to={`${itemPath(workbook)}?c=part-4-toolkit`} className="text-link font-bold">Print the scorecard from the Workbook</Link></p>}
          <p><Link to="/play" className="text-link font-bold">Or run the drill and see what you can prove</Link></p>
        </aside>
      </div>
    </div>
  )
}
