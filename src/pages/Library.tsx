import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { ItemCard } from '@/components/ItemCard'
import { KIND_META, allTopics, countByKind, items, kindFromParam, kindsPresent } from '@/lib/library'
import { useTitle } from '@/lib/useTitle'
import { cn } from '@/lib/utils'

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'min-h-11 rounded-full border-2 px-4 font-semibold transition-colors cursor-pointer',
        active ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card hover:border-primary',
      )}
    >
      {children}
    </button>
  )
}

export default function Library() {
  const [params, setParams] = useSearchParams()
  const kind = kindFromParam(params.get('kind'))
  const topic = params.get('topic')
  const q = params.get('q') ?? ''
  useTitle(kind ? KIND_META[kind].plural : 'Library')

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) v ? next.set(k, v) : next.delete(k)
    setParams(next, { replace: true })
  }

  const results = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean)
    return items.filter((i) => {
      if (kind && i.kind !== kind) return false
      if (topic && !i.topics.includes(topic)) return false
      const hay = `${i.title} ${i.subtitle ?? ''} ${i.description} ${i.author ?? ''} ${i.topics.join(' ')}`.toLowerCase()
      return terms.every((t) => hay.includes(t))
    })
  }, [kind, topic, q])

  const filtered = !!(kind || topic || q)

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl font-black sm:text-5xl">{kind ? KIND_META[kind].plural : 'Everything'}</h1>
      <p className="text-muted-foreground mt-2 max-w-2xl text-lg">{kind ? KIND_META[kind].blurb : 'Every guide, comic, video, story and handout in one place.'}</p>

      <search className="mt-8 block">
        <label htmlFor="q" className="mb-2 block text-lg font-bold">Search</label>
        <div className="relative max-w-xl">
          <Search aria-hidden className="text-muted-foreground pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2" />
          <Input id="q" type="search" value={q} onChange={(e) => update({ q: e.target.value || null })} placeholder="Try “text message” or “bank”" className="pl-12" />
        </div>
      </search>

      <div className="mt-6 space-y-4">
        <div role="group" aria-label="Filter by type" className="flex flex-wrap gap-2">
          <Chip active={!kind} onClick={() => update({ kind: null })}>All ({items.length})</Chip>
          {kindsPresent.map((k) => (
            <Chip key={k} active={kind === k} onClick={() => update({ kind: KIND_META[k].param })}>{KIND_META[k].plural} ({countByKind(k)})</Chip>
          ))}
        </div>
        {allTopics.length > 0 && (
          <div role="group" aria-label="Filter by topic" className="flex flex-wrap items-center gap-2">
            <span className="mr-1 font-semibold">Topic:</span>
            {allTopics.map((t) => (
              <Chip key={t} active={topic === t} onClick={() => update({ topic: topic === t ? null : t })}>{t}</Chip>
            ))}
          </div>
        )}
      </div>

      <p className="mt-8 text-lg font-semibold" role="status">
        {results.length === 0 ? 'Nothing matches.' : `${results.length} ${results.length === 1 ? 'result' : 'results'}`}
      </p>

      {results.length > 0 ? (
        <div className="mt-4 grid gap-6 grid-cols-[repeat(auto-fill,minmax(17rem,1fr))]">
          {results.map((i, n) => <ItemCard key={i.id} item={i} eager={n < 3} />)}
        </div>
      ) : (
        <div className="bg-card mt-4 max-w-xl space-y-4 rounded-xl border-2 p-6">
          <p className="text-lg">
            {items.length === 0
              ? 'Nothing has been added yet. Add files to the content folder and publish again.'
              : 'Try fewer words, or clear the filters to see everything.'}
          </p>
          {filtered && <Button variant="outline" onClick={() => setParams({}, { replace: true })}>Clear search and filters</Button>}
        </div>
      )}
    </div>
  )
}
