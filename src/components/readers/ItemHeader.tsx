import { Link } from 'react-router'
import { ArrowLeft, Download } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { KIND_ICONS } from '@/components/Cover'
import { KIND_META, formatBytes, itemFacts, mediaUrl, type Item } from '@/lib/library'
import { cn } from '@/lib/utils'

export function ItemHeader({ item }: { item: Item }) {
  const Icon = KIND_ICONS[item.kind]
  const meta = KIND_META[item.kind]
  return (
    <div className="space-y-3">
      <Link to={`/library?kind=${meta.param}`} className="text-link inline-flex min-h-11 items-center gap-2 font-semibold no-print">
        <ArrowLeft className="size-5" /> All {meta.plural.toLowerCase()}
      </Link>
      <div className="flex flex-wrap items-center gap-3">
        <Badge variant="secondary"><Icon /> {meta.singular}</Badge>
        {itemFacts(item).map((f) => <span key={f} className="text-muted-foreground font-medium">{f}</span>)}
      </div>
      <h1 className="font-display max-w-3xl text-3xl leading-tight font-extrabold sm:text-4xl">{item.title}</h1>
      {item.subtitle && <p className="font-display text-muted-foreground max-w-2xl text-xl">{item.subtitle}</p>}
      {item.author && <p className="text-muted-foreground">By {item.author}</p>}
      {item.description && <p className="max-w-2xl text-lg">{item.description}</p>}
      {item.download && (
        <a
          href={mediaUrl(item.download.url)}
          download
          className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'no-print no-underline')}
        >
          <Download /> Download {item.download.ext.toUpperCase()} ({formatBytes(item.download.bytes)})
        </a>
      )}
    </div>
  )
}
