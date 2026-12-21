import { mediaUrl, type Item } from '@/lib/library'

export function VideoPlayer({ item }: { item: Item }) {
  const v = item.video
  if (!v) return null
  return (
    <div className="bg-primary overflow-hidden rounded-xl border-2 border-primary">
      {v.youtube ? (
        <iframe
          className="aspect-video w-full"
          src={`https://www.youtube-nocookie.com/embed/${v.youtube}`}
          title={item.title}
          allow="accelerometer; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <video
          className="aspect-video w-full bg-black"
          controls
          playsInline
          preload="metadata"
          poster={v.poster ? mediaUrl(v.poster) : undefined}
          src={mediaUrl(v.src)}
        >
          {v.captions?.map((c) => (
            <track key={c.src} kind="captions" src={mediaUrl(c.src)} srcLang={c.lang} label={c.label} />
          ))}
          Your browser cannot play this video. Use the download button instead.
        </video>
      )}
    </div>
  )
}
