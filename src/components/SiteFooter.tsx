import { Link } from 'react-router'
import { siteConfig } from '@/site.config'
import { Logo } from '@/components/Logo'
import { LENSES } from '@/lenses'

export function SiteFooter() {
  return (
    <footer className="no-print bg-card mt-20 border-t-2">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.3fr_1fr]">
        <div className="space-y-3">
          <Logo />
          <p className="text-muted-foreground max-w-md text-base">
            A novel and manual about keeping powerful systems answerable. Free to read, print and share. Everything runs in your browser, with no tracking.
          </p>
          <p className="text-muted-foreground text-sm">Written by {siteConfig.author}.</p>
        </div>
        <div className="space-y-3">
          <p className="font-display text-lg font-bold">The nine lenses</p>
          <ul className="flex flex-wrap gap-2">
            {LENSES.map((l) => (
              <li key={l.id}><Link to={`/lenses#${l.id}`} className="bg-secondary hover:bg-accent rounded-md px-2.5 py-1 text-sm font-semibold no-underline">{l.name}</Link></li>
            ))}
          </ul>
          <p className="text-sm"><Link to="/about" className="text-link underline">About this site</Link></p>
        </div>
      </div>
    </footer>
  )
}
