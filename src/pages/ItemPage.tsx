import { Link, useParams } from 'react-router'
import { ItemHeader } from '@/components/readers/ItemHeader'
import { ComicViewer } from '@/components/readers/ComicViewer'
import { ArticleReader } from '@/components/readers/ArticleReader'
import { VideoPlayer } from '@/components/readers/VideoPlayer'
import { ItemCard } from '@/components/ItemCard'
import { findItem, items, mediaUrl } from '@/lib/library'
import { useTitle } from '@/lib/useTitle'
import NotFound from '@/pages/NotFound'

export default function ItemPage() {
  const { kind, slug } = useParams()
  const item = findItem(kind, slug)
  useTitle(item?.title)
  if (!item) return <NotFound />

  const related = items.filter((i) => i.id !== item.id && (i.kind === item.kind || i.topics.some((t) => item.topics.includes(t)))).slice(0, 3)
  const isText = !!item.content
  const isPages = !!item.pages?.length

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <ItemHeader item={item} />
      <div className="mt-8">
        {item.kind === 'video' && <VideoPlayer item={item} />}
        {isPages && <ComicViewer item={item} />}
        {isText && <ArticleReader item={item} />}
        {item.pdfOnly && item.download && (
          <iframe title={item.title} src={mediaUrl(item.download.url)} className="bg-card h-[80dvh] w-full rounded-xl border-2" />
        )}
        {item.downloadOnly && <p className="bg-card rounded-xl border-2 p-5 text-lg">This file can’t be shown on the page. Use the download button above to open it.</p>}
      </div>

      {related.length > 0 && (
        <section className="no-print mt-16 border-t-2 pt-10" aria-labelledby="more-h">
          <h2 id="more-h" className="font-display text-2xl font-extrabold">Keep going</h2>
          <div className="mt-5 grid gap-6 grid-cols-[repeat(auto-fill,minmax(17rem,1fr))]">{related.map((r) => <ItemCard key={r.id} item={r} />)}</div>
          <p className="mt-6"><Link to="/library" className="text-link font-bold">See everything</Link></p>
        </section>
      )}
    </div>
  )
}
