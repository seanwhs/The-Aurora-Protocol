import { Link } from 'react-router'
import { ArrowRight, BookOpen, Gamepad2, NotebookPen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ItemCard } from '@/components/ItemCard'
import { LENSES } from '@/lenses'
import { findBySlug, itemPath, startHere } from '@/lib/library'
import { siteConfig } from '@/site.config'
import { useTitle } from '@/lib/useTitle'

const SERIES = [
  ['I', 'The Aurora Protocol', 'Name the pressure before you name the fix.'],
  ['II', 'The Boundary Ledger', 'If it is not in the ledger, it did not happen.'],
  ['III', 'The Refusal Log', 'If a prompt is a permission, a refusal is a duty.'],
  ['IV', 'The Harness', 'A promise without a test is marketing.'],
  ['V', 'The Agents', 'One conductor, one kill chain, one handoff gate.'],
  ['VI', 'The Attention Ledger', 'Attention is a budget; route it like one.'],
  ['VII', 'The Quiet Brain', 'At 3 a.m., the slow brain answers: look, don’t do.'],
  ['VIII', 'Overalls', 'A home is a door you own, a key you can revoke, a ledger you can read.'],
]
const CAST = [
  ['Mira Chen', 'conductor'], ['Devi', 'harness'], ['Auntie Lim', 'the person it is for'], ['Uncle Hassan', 'kopitiam owner'],
  ['Arjun', 'framework'], ['Mei Lin', 'the stop'], ['Raj', 'red team'], ['Nadia', 'multilingual guardian'], ['Jia Hui', 'on-call'], ['Kopi Bot', 'the notebook'],
]

export default function Home() {
  useTitle()
  const book = findBySlug('book', siteConfig.bookSlug)
  const workbook = findBySlug('book', siteConfig.workbookSlug)
  const picks = startHere(3)

  return (
    <>
      <section className="aurora-bg border-b-2">
        <div className="mx-auto max-w-6xl px-4 pt-14 pb-16 sm:px-6 sm:pt-24 sm:pb-24">
          <p className="text-muted-foreground text-sm font-bold tracking-[0.2em] uppercase">The Aurora Protocol series · all eight volumes</p>
          <h1 className="font-display mt-4 max-w-4xl text-5xl leading-[1.04] font-black tracking-tight sm:text-7xl">
            Nine questions. <span className="text-aurora">One house.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-xl leading-relaxed">
            How ordinary people, careful engineers and honest questions keep powerful systems answerable. A novel and a manual in nine movements, a companion workbook, and a 3 a.m. drill you can walk through.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {book && <Button asChild size="lg"><Link to={itemPath(book)}><BookOpen /> Read the Compendium</Link></Button>}
            {workbook && <Button asChild size="lg" variant="outline"><Link to={itemPath(workbook)}><NotebookPen /> Open the Workbook</Link></Button>}
            <Button asChild size="lg" variant="outline"><Link to="/play"><Gamepad2 /> Play the Drill</Link></Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6" aria-labelledby="notebook-h">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.5fr] lg:gap-14">
          <div className="space-y-4">
            <h2 id="notebook-h" className="font-display text-3xl font-extrabold sm:text-4xl">Kopi Bot’s notebook</h2>
            <p className="text-lg">
              A small robot writes one line per movement: owner field first, expiry blank until a human signs. By the last movement the notebook holds nine lines, and those lines are the house.
            </p>
            <p className="text-muted-foreground">Each line is a lens, and each lens asks one question. Tap a line to meet its lens.</p>
            <Button asChild variant="outline"><Link to="/lenses">Explore the nine lenses <ArrowRight /></Link></Button>
          </div>
          <ol className="bg-card divide-y-2 overflow-hidden rounded-2xl border-2" aria-label="The nine notebook lines">
            {LENSES.map((l, i) => (
              <li key={l.id}>
                <Link to={`/lenses#${l.id}`} className="hover:bg-accent group flex items-baseline gap-4 px-5 py-4 no-underline">
                  <span aria-hidden className="font-display text-muted-foreground w-6 shrink-0 text-lg font-bold">{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="font-display block text-lg leading-snug font-semibold">{l.line}</span>
                    <span className="text-muted-foreground mt-0.5 flex flex-wrap items-center gap-x-3 text-sm">
                      <span className="inline-flex items-center gap-1.5 font-bold" style={{ color: l.color }}>
                        <span aria-hidden className="size-2.5 rounded-full" style={{ background: l.color }} />{l.name}
                      </span>
                      <span>{l.asks}</span>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6" aria-labelledby="ways-h">
        <h2 id="ways-h" className="font-display text-3xl font-extrabold">Three ways in</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {[
            { Icon: BookOpen, t: 'Read', d: 'Start with the story. Every movement retells its volume, then hands you the manual: What, Why, When, How, with the code.', to: book ? itemPath(book) : '/library', b: 'Open the Compendium' },
            { Icon: NotebookPen, t: 'Practise', d: 'Work a system you own through each lens: story checks, decoder drills, labs with pass marks, and an answer key.', to: workbook ? itemPath(workbook) : '/library', b: 'Open the Workbook' },
            { Icon: Gamepad2, t: 'Play', d: 'Walk the kopitiam at 3 a.m. and run the full-stack drill: ten gates, one night, one vague prompt.', to: '/play', b: 'Start the drill' },
          ].map(({ Icon, t, d, to, b }) => (
            <div key={t} className="bg-card flex flex-col gap-3 rounded-2xl border-2 p-6">
              <span className="bg-secondary grid size-12 place-items-center rounded-xl"><Icon className="size-6" /></span>
              <h3 className="font-display text-2xl font-bold">{t}</h3>
              <p className="text-muted-foreground flex-1 text-base">{d}</p>
              <Button asChild variant="outline" className="self-start"><Link to={to}>{b} <ArrowRight /></Link></Button>
            </div>
          ))}
        </div>
      </section>

      {picks.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6" aria-labelledby="library-h">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="library-h" className="font-display text-3xl font-extrabold">In the library</h2>
            <Link to="/library" className="text-link font-bold">Everything <ArrowRight className="inline size-4" /></Link>
          </div>
          <div className="mt-6 grid gap-6 grid-cols-[repeat(auto-fill,minmax(17rem,1fr))]">
            {picks.map((i, n) => <ItemCard key={i.id} item={i} eager={n === 0} />)}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6" aria-labelledby="series-h">
        <h2 id="series-h" className="font-display text-3xl font-extrabold">The series at a glance</h2>
        <div className="bg-card mt-6 overflow-x-auto rounded-2xl border-2">
          <table className="w-full min-w-[34rem] text-left">
            <caption className="sr-only">Eight volumes and the one line each adds to the notebook</caption>
            <thead><tr className="bg-secondary"><th className="px-5 py-3">Volume</th><th className="px-5 py-3">Title</th><th className="px-5 py-3">The line it adds</th></tr></thead>
            <tbody>
              {SERIES.map(([v, t, l]) => (
                <tr key={v} className="border-t-2"><td className="font-display px-5 py-3 font-bold">{v}</td><td className="px-5 py-3 font-semibold">{t}</td><td className="text-muted-foreground px-5 py-3">{l}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6" aria-labelledby="cast-h">
        <h2 id="cast-h" className="font-display text-3xl font-extrabold">The cast around the table</h2>
        <ul className="mt-5 flex flex-wrap gap-2">
          {CAST.map(([n, r]) => (
            <li key={n} className="bg-card rounded-full border-2 px-4 py-1.5"><span className="font-bold">{n}</span> <span className="text-muted-foreground">· {r}</span></li>
          ))}
        </ul>
        <p className="text-muted-foreground mt-4 max-w-2xl">And Pallimpsest: not a villain, but the mirror deployment that skips every gate, and so teaches why each gate exists.</p>
      </section>
    </>
  )
}
