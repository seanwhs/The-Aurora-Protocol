import { useEffect } from 'react'
import { Link, useLocation } from 'react-router'
import { ArrowRight, BookOpen, NotebookPen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LENSES } from '@/lenses'
import { findBySlug, itemPath } from '@/lib/library'
import { siteConfig } from '@/site.config'
import { useTitle } from '@/lib/useTitle'

export default function Lenses() {
  useTitle('The nine lenses')
  const book = findBySlug('book', siteConfig.bookSlug)
  const workbook = findBySlug('book', siteConfig.workbookSlug)
  const { hash } = useLocation()
  useEffect(() => {
    // HashRouter owns the URL hash, so "#press" arrives as a path suffix; scroll to the lens by id.
    const id = hash.replace('#', '')
    if (id) document.getElementById(id)?.scrollIntoView({ block: 'start' })
  }, [hash])

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl font-black sm:text-5xl">The nine lenses</h1>
      <p className="mt-3 max-w-3xl text-lg">
        Eight volumes answer one question in nine parts: who is allowed, who decides, what can be proved, what permission a sentence grants, what was tested, who conducts, where attention goes, which brain answers, and where the agent lives.
      </p>
      <ol className="mt-10 space-y-6">
        {LENSES.map((l, i) => (
          <li key={l.id} id={l.id} className="bg-card scroll-mt-28 rounded-2xl border-2 p-6 sm:p-8" style={{ borderLeftColor: l.color, borderLeftWidth: 10 }}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-3xl font-extrabold">
                <span className="text-muted-foreground mr-3 text-xl">{i + 1}</span>{l.name}
                <span className="text-muted-foreground ml-3 text-xl font-semibold">{l.short}</span>
              </h2>
              <p className="text-muted-foreground font-semibold">Volume {l.volume} · Movement {l.movement}</p>
            </div>
            <p className="font-display mt-4 text-2xl leading-snug font-semibold">{l.asks}</p>
            <blockquote className="mt-4 border-l-4 pl-4 text-lg italic" style={{ borderColor: l.color }}>“{l.line}”</blockquote>
            <p className="mt-4 text-lg">{l.concept}</p>
            <p className="text-muted-foreground mt-3 text-sm">Enforcing lab: <code className="bg-muted rounded px-1.5 py-0.5 font-mono">{l.lab}</code></p>
            <div className="mt-5 flex flex-wrap gap-3">
              {book && <Button asChild variant="outline" size="sm"><Link to={`${itemPath(book)}?c=${l.chapter}`}><BookOpen /> Read Movement {l.movement}</Link></Button>}
              {workbook && <Button asChild variant="outline" size="sm"><Link to={`${itemPath(workbook)}?c=${l.chapter}`}><NotebookPen /> Workbook lab</Link></Button>}
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-10 flex flex-wrap gap-3">
        <Button asChild size="lg"><Link to="/scorecard">Score your system <ArrowRight /></Link></Button>
        <Button asChild size="lg" variant="outline"><Link to="/play">Play the drill</Link></Button>
      </div>
    </div>
  )
}
