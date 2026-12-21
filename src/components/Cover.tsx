import { cn } from '@/lib/utils'
import { mediaUrl, type Item } from '@/lib/library'
import { BookOpen, FileText, Images, ScrollText, CirclePlay } from 'lucide-react'

const ICONS = { book: BookOpen, comic: Images, video: CirclePlay, story: ScrollText, document: FileText } as const
const TONES = ['bg-[linear-gradient(135deg,#0a1230,#1b3a63_60%,#1f7a6a)] text-white', 'bg-[linear-gradient(135deg,#120f33,#3a2a7a_60%,#2a6f8a)] text-white', 'bg-[linear-gradient(135deg,#071a24,#0f5a55_60%,#5a3fb0)] text-white']

/** 16:9 thumbnail. Uses a real image when there is one, otherwise a typographic cover. */
export function Cover({ item, className, eager = false }: { item: Item; className?: string; eager?: boolean }) {
  const img = item.kind === 'video' ? item.poster ?? item.video?.poster : item.cover
  const Icon = ICONS[item.kind]
  if (img) {
    return (
      <div className={cn('bg-muted relative aspect-video overflow-hidden', className)}>
        <img
          src={mediaUrl(img)}
          alt=""
          loading={eager ? 'eager' : 'lazy'}
          className={cn('h-full w-full', item.kind === 'document' ? 'object-contain' : 'object-cover')}
        />
        {item.kind === 'video' && (
          <span aria-hidden className="absolute inset-0 grid place-items-center">
            <span className="bg-primary/85 grid size-16 place-items-center rounded-full text-white"><CirclePlay className="size-9" /></span>
          </span>
        )}
      </div>
    )
  }
  const tone = TONES[[...item.slug].reduce((n, c) => n + c.charCodeAt(0), 0) % TONES.length]
  return (
    <div className={cn('relative flex aspect-video flex-col justify-between overflow-hidden p-5', tone, className)}>
      <Icon aria-hidden className="size-7 opacity-80" />
      <div>
        <p className="font-display text-2xl leading-tight font-bold [text-wrap:balance]">{item.title}</p>
        {item.author && <p className="mt-2 text-sm opacity-85">{item.author}</p>}
      </div>
      <span aria-hidden className="absolute top-0 right-6 h-full w-2 bg-[linear-gradient(#2fe0b0,#8b7cf8)] opacity-90" />
    </div>
  )
}

export const KIND_ICONS = ICONS
