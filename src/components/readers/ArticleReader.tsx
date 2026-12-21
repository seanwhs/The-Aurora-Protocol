import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ArrowLeft, ArrowRight, List } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { mediaUrl, type Item, type Section } from '@/lib/library'
import { getProgress, setProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'

const cache = new Map<string, Section[]>()

function useSections(url?: string) {
  const [sections, setSections] = useState<Section[] | null>(url ? cache.get(url) ?? null : null)
  const [error, setError] = useState(false)
  useEffect(() => {
    if (!url || cache.has(url)) return
    let cancelled = false
    fetch(mediaUrl(url))
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() })
      .then((d: { sections: Section[] }) => { cache.set(url, d.sections); if (!cancelled) setSections(d.sections) })
      .catch(() => { if (!cancelled) setError(true) })
    return () => { cancelled = true }
  }, [url])
  return { sections: url ? cache.get(url) ?? sections : null, error }
}

function ChapterList({ item, sections, current, onPick }: { item: Item; sections: Section[]; current: string; onPick?: () => void }) {
  return (
    <ol className="space-y-1">
      {sections.map((s) => {
        const active = s.id === current
        const Row = (
          <Link
            to={`/read/${item.kind}/${item.slug}?c=${s.id}`}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'block rounded-lg px-3 py-2.5 leading-snug no-underline hover:bg-accent',
              active && 'bg-primary text-primary-foreground hover:bg-primary font-semibold',
            )}
          >
            {s.eyebrow && <span className={cn('block text-sm', active ? 'opacity-85' : 'text-muted-foreground')}>{s.eyebrow}</span>}
            {s.title}
          </Link>
        )
        return <li key={s.id}>{onPick ? <SheetClose asChild>{Row}</SheetClose> : Row}</li>
      })}
    </ol>
  )
}

/** Reads converted books, stories and documents. Several chapters get a contents list. */
export function ArticleReader({ item }: { item: Item }) {
  const { sections, error } = useSections(item.content)
  const [params] = useSearchParams()
  const wanted = params.get('c') ?? getProgress(item.id)
  const index = useMemo(() => {
    if (!sections) return 0
    const i = sections.findIndex((s) => s.id === wanted)
    return i >= 0 ? i : 0
  }, [sections, wanted])
  const section = sections?.[index]

  const sectionId = section?.id
  const first = useRef(true)
  useEffect(() => {
    if (!sectionId) return
    setProgress(item.id, sectionId)
    if (first.current) { first.current = false; return }
    const el = document.getElementById('reader-top')
    window.scrollTo({ top: el ? el.getBoundingClientRect().top + window.scrollY - 90 : 0 })
  }, [sectionId, item.id])

  if (error) return <p className="bg-stop-soft rounded-lg border-2 border-stop p-4 font-medium">This text could not be loaded. Check your connection and refresh the page. You can also download the original file above.</p>
  if (!sections || !section) return <p className="text-muted-foreground py-10 text-lg" role="status">Loading…</p>

  const multi = sections.length > 1
  const prev = sections[index - 1]
  const next = sections[index + 1]
  const html = section.html.replaceAll('src="media/', `src="${import.meta.env.BASE_URL}media/`)

  return (
    <div id="reader-top" className={cn('grid gap-10', multi && 'lg:grid-cols-[17rem_minmax(0,1fr)]')}>
      {multi && (
        <>
          <aside className="no-print hidden lg:block">
            <nav aria-label="Chapters" className="sticky top-28 max-h-[calc(100dvh-8rem)] overflow-y-auto pr-2">
              <p className="font-display mb-3 text-lg font-bold">Chapters</p>
              <ChapterList item={item} sections={sections} current={section.id} />
            </nav>
          </aside>
          <div className="no-print lg:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="lg" className="w-full justify-between">
                  <span className="inline-flex items-center gap-2"><List /> Chapters</span>
                  <span className="text-muted-foreground truncate text-sm font-medium">{section.title}</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="overflow-y-auto">
                <SheetHeader><SheetTitle>Chapters</SheetTitle><SheetDescription>{item.title}</SheetDescription></SheetHeader>
                <nav aria-label="Chapters" className="px-3 pb-6"><ChapterList item={item} sections={sections} current={section.id} onPick={() => {}} /></nav>
              </SheetContent>
            </Sheet>
          </div>
        </>
      )}

      <article className="min-w-0">
        {(multi || section.eyebrow) && (
          <header className="mb-6 max-w-2xl space-y-2">
            {section.eyebrow && <p className="text-muted-foreground text-lg font-semibold">{section.eyebrow}</p>}
            <h2 className="font-display text-3xl leading-tight font-extrabold sm:text-4xl">{section.title}</h2>
            {section.headings.length > 2 && (
              <nav aria-label="On this page" className="bg-card mt-5 rounded-xl border-2 p-4">
                <p className="mb-2 font-bold">In this chapter</p>
                <ul className="grid gap-x-6 sm:grid-cols-2">
                  {section.headings.map((h) => (
                    <li key={h.id}><a href={`#${h.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(h.id)?.scrollIntoView() }} className="text-link block py-1">{h.text}</a></li>
                  ))}
                </ul>
              </nav>
            )}
          </header>
        )}
        <div className="reader" dangerouslySetInnerHTML={{ __html: html }} />

        {multi && (
          <nav aria-label="Chapter navigation" className="no-print mt-14 grid max-w-2xl gap-3 sm:grid-cols-2">
            {prev ? (
              <Button asChild variant="outline" size="lg" className="h-auto justify-start py-3 text-left whitespace-normal">
                <Link to={`/read/${item.kind}/${item.slug}?c=${prev.id}`}><ArrowLeft /><span><span className="block text-sm font-medium">Previous</span>{prev.title}</span></Link>
              </Button>
            ) : <span />}
            {next && (
              <Button asChild size="lg" className="h-auto justify-end py-3 text-right whitespace-normal sm:col-start-2">
                <Link to={`/read/${item.kind}/${item.slug}?c=${next.id}`}><span><span className="block text-sm font-medium opacity-85">Next</span>{next.title}</span><ArrowRight /></Link>
              </Button>
            )}
          </nav>
        )}
      </article>
    </div>
  )
}
