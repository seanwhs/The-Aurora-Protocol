import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Check, ClipboardCopy, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { drill, gates } from './data'
import { clock, gateScore, readBest, saveBest, totalScore, useDrill } from './store'
import { findBySlug, itemPath } from '@/lib/library'
import { siteConfig } from '@/site.config'
import { cn } from '@/lib/utils'

export function Debrief() {
  const { results, ledger, trust, tokens, minutes, reset } = useDrill()
  const [copied, setCopied] = useState(false)
  const score = totalScore(results)
  const book = findBySlug('book', siteConfig.bookSlug)
  const workbook = findBySlug('book', siteConfig.workbookSlug)
  const weak = gates.filter((g) => gateScore(results[g.id]?.wrong) < 2)
  const [best] = useState(readBest)
  useEffect(() => { saveBest(score, trust) }, [score, trust])

  const verdict = score >= 19 && trust >= 85 ? 'Provable. Every gate left a row you can show.' : score >= 15 ? 'Solid. A few gates took a second try; those are your next drill.' : 'Honest. You finished, and now you know exactly which lenses to rework.'
  const md = () => ['# Blind-spot list (drill night)', '', `Score: ${score} / ${gates.length * 2} · Trust ${trust}/100`, '',
    '| Not yet proven | Why | Owner | Revisit by |', '|---|---|---|---|',
    ...(weak.length ? weak.map((g) => `| ${g.lens} | needed a second try | (name a human) | (date) |`) : ['| none tonight | all gates clean | n/a | next release |']),
    '', 'Expiry is left blank until a human signs.'].join('\n')
  const copy = async () => { try { await navigator.clipboard.writeText(md()); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* ignore */ } }

  return (
    <section className="space-y-8" aria-labelledby="debrief-h">
      <div className="aurora-bg bg-card rounded-2xl border-2 p-6 sm:p-10">
        <p className="text-muted-foreground text-sm font-bold tracking-[0.2em] uppercase">{clock(minutes)} · {drill.ending.title}</p>
        <h2 id="debrief-h" className="font-display mt-2 text-4xl font-black sm:text-5xl">Drill complete</h2>
        <p className="mt-3 max-w-2xl text-lg">{drill.ending.text}</p>
        <dl className="mt-6 grid gap-4 sm:grid-cols-4">
          {[['Score', `${score} / ${gates.length * 2}`], ['Trust', `${trust} / 100`], ['Attention left', `${tokens} / 100`], ['Ledger rows', String(ledger.length)]].map(([k, v]) => (
            <div key={k} className="bg-background/70 rounded-xl border-2 p-4"><dt className="text-muted-foreground text-sm font-semibold">{k}</dt><dd className="font-display text-3xl font-black">{v}</dd></div>
          ))}
        </dl>
        <p className="mt-5 text-lg font-semibold">{verdict}</p>
        {best && <p className="text-muted-foreground mt-1 text-sm">Your best on this device: {best.score} / {gates.length * 2} (trust {best.trust}), {best.date}.</p>}
      </div>

      <div>
        <h3 className="font-display text-2xl font-bold">Lens by lens</h3>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {gates.map((g) => {
            const sc = gateScore(results[g.id]?.wrong)
            return (
              <li key={g.id} className="bg-card flex items-center justify-between gap-3 rounded-xl border-2 p-4" style={{ borderLeftColor: g.color, borderLeftWidth: 8 }}>
                <div className="min-w-0">
                  <p className="font-bold">{g.order}. {g.lens} <span className="text-muted-foreground font-medium">· {g.title}</span></p>
                  <p className="text-muted-foreground text-sm">{sc === 2 ? 'Clean first time.' : sc === 1 ? 'Needed a second try.' : 'Not run.'}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className={cn('rounded-md px-2 py-1 font-mono text-sm font-bold', sc === 2 ? 'bg-go-soft text-go' : 'bg-pause-soft')}>{sc}/2</span>
                  {sc < 2 && book && <Link to={`${itemPath(book)}?c=${g.chapter}`} className="text-link text-sm font-bold">Review</Link>}
                </div>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <h3 className="font-display text-2xl font-bold">The ledger you built</h3>
          <ol className="bg-card mt-4 divide-y-2 rounded-xl border-2">
            {ledger.map((r) => (
              <li key={r.gate} className="p-3 text-sm"><p className="font-mono text-xs opacity-70">{r.time} · {r.lens} · owner first, expiry blank until signed</p><p className="mt-1 text-base">{r.text}</p></li>
            ))}
          </ol>
        </div>
        <div>
          <h3 className="font-display text-2xl font-bold">Your blind-spot list</h3>
          <p className="text-muted-foreground mt-2">A release without one is a night without a map. Publish it with a name on every line.</p>
          <ul className="bg-card mt-4 space-y-2 rounded-xl border-2 p-4">
            {weak.length === 0 ? <li>Nothing tripped you tonight. Now run the drill on your real system.</li> : weak.map((g) => <li key={g.id}><strong>{g.lens}</strong>: needed a second try. Owner: ________</li>)}
          </ul>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button variant="outline" onClick={copy}>{copied ? <Check /> : <ClipboardCopy />} {copied ? 'Copied' : 'Copy as Markdown'}</Button>
            <Button onClick={reset}><RotateCcw /> Run it again</Button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        {workbook && <Button asChild variant="outline"><Link to={`${itemPath(workbook)}?c=part-3-the-full-stack-drill`}>Run the drill on your real system (Workbook)</Link></Button>}
        <Button asChild variant="outline"><Link to="/scorecard">Score your own system</Link></Button>
        <Button asChild variant="ghost"><Link to="/lenses">Revisit the nine lenses</Link></Button>
      </div>
    </section>
  )
}
