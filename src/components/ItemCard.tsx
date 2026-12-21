import { Link } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { Cover, KIND_ICONS } from '@/components/Cover'
import { KIND_META, itemFacts, itemPath, type Item } from '@/lib/library'

export function ItemCard({ item, eager }: { item: Item; eager?: boolean }) {
  const Icon = KIND_ICONS[item.kind]
  const facts = itemFacts(item)
  return (
    <article className="bg-card group relative flex flex-col overflow-hidden rounded-xl border-2 transition-colors focus-within:border-primary hover:border-primary">
      <Cover item={item} eager={eager} className="border-b" />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary"><Icon /> {KIND_META[item.kind].singular}</Badge>
          {facts.map((f) => <span key={f} className="text-muted-foreground text-sm font-medium">{f}</span>)}
        </div>
        <h3 className="font-display text-xl leading-snug font-bold">
          <Link to={itemPath(item)} className="no-underline after:absolute after:inset-0 after:content-['']">
            {item.title}
          </Link>
        </h3>
        {item.description && <p className="text-muted-foreground line-clamp-3 text-base">{item.description}</p>}
        <p className="text-link mt-auto pt-1 font-bold underline underline-offset-4">
          {KIND_META[item.kind].verb} {item.kind === 'video' ? 'the video' : item.kind === 'document' ? 'the handout' : `the ${item.kind}`}
        </p>
      </div>
    </article>
  )
}
