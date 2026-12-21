import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Maximize2, Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { mediaUrl, type Item } from '@/lib/library'
import { clearProgress, getProgress, setProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'

/** Page-by-page viewer used for comics and for PDF handouts. */
export function ComicViewer({ item }: { item: Item }) {
  const pages = item.pages ?? []
  const total = pages.length
  const [index, setIndex] = useState(() => {
    const saved = Number(getProgress(item.id))
    return Number.isInteger(saved) && saved > 0 && saved < total ? saved : 0
  })
  const [resumed, setResumed] = useState(index > 0)
  const touch = useRef<number | null>(null)
  const top = useRef<HTMLDivElement>(null)

  const go = useCallback((n: number) => {
    const next = Math.min(total - 1, Math.max(0, n))
    setIndex(next)
    setResumed(false)
    setProgress(item.id, String(next))
    top.current?.scrollIntoView({ block: 'start' })
  }, [total, item.id])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return
      if (e.key === 'ArrowRight') go(index + 1)
      if (e.key === 'ArrowLeft') go(index - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, index])

  // Warm the cache for the next page.
  useEffect(() => {
    if (pages[index + 1]) new Image().src = mediaUrl(pages[index + 1].src)
  }, [index, pages])

  if (!total) return null
  const page = pages[index]
  const single = total === 1
  const finished = index === total - 1

  return (
    <section aria-label={`${item.title}, page viewer`} className="space-y-4" ref={top}>
      {resumed && (
        <p className="bg-pause-soft flex flex-wrap items-center gap-3 rounded-lg border-2 border-pause p-3 font-medium">
          You left off at page {index + 1}.
          <Button size="sm" variant="outline" onClick={() => { clearProgress(item.id); go(0) }}>Start from page 1</Button>
        </p>
      )}

      <div
        className="bg-card overflow-hidden rounded-xl border-2"
        onTouchStart={(e) => { touch.current = e.touches[0].clientX }}
        onTouchEnd={(e) => {
          if (touch.current == null) return
          const dx = e.changedTouches[0].clientX - touch.current
          touch.current = null
          if (Math.abs(dx) > 60) go(index + (dx < 0 ? 1 : -1))
        }}
      >
        <img
          key={page.src}
          src={mediaUrl(page.src)}
          width={page.w}
          height={page.h}
          alt={`${item.title}, page ${index + 1} of ${total}`}
          className={cn('mx-auto h-auto w-full', single && 'max-w-2xl')}
        />
      </div>

      {!single && (
        <div className="flex flex-wrap items-center justify-between gap-3 no-print">
          <Button size="lg" variant="outline" onClick={() => go(index - 1)} disabled={index === 0}>
            <ChevronLeft /> Back
          </Button>
          <p className="font-semibold" aria-live="polite">Page {index + 1} of {total}</p>
          <Button size="lg" onClick={() => go(index + 1)} disabled={finished}>
            Next <ChevronRight />
          </Button>
        </div>
      )}

      <div className="flex flex-wrap gap-3 no-print">
        <a href={mediaUrl(page.src)} target="_blank" rel="noreferrer" className="text-link inline-flex min-h-11 items-center gap-2 font-semibold">
          <Maximize2 className="size-4" /> Open this page full size<span className="sr-only"> (new tab)</span>
        </a>
        {single && (
          <Button variant="secondary" size="sm" onClick={() => window.print()}><Printer /> Print</Button>
        )}
      </div>

      {item.truncated && (
        <p className="text-muted-foreground">Showing the first {total} of {item.totalPages} pages. Download the file to read the rest.</p>
      )}

      {!single && (
        <ol className="no-print flex gap-2 overflow-x-auto pb-2" aria-label="Pages">
          {pages.map((p, i) => (
            <li key={p.src} className="shrink-0">
              <button
                type="button"
                onClick={() => go(i)}
                aria-label={`Go to page ${i + 1}`}
                aria-current={i === index}
                className={cn('block overflow-hidden rounded-lg border-2 cursor-pointer', i === index ? 'border-primary ring-primary ring-2' : 'border-border opacity-80 hover:opacity-100')}
              >
                <img src={mediaUrl(p.src)} alt="" loading="lazy" className="h-16 w-auto sm:h-20" />
              </button>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
