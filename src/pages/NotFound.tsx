import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { useTitle } from '@/lib/useTitle'

export default function NotFound() {
  useTitle('Page not found')
  return (
    <div className="mx-auto max-w-2xl space-y-5 px-4 py-20 sm:px-6">
      <h1 className="font-display text-4xl font-black">We can’t find that page</h1>
      <p className="text-lg">The link may be old, or the item may have been removed. You can browse everything from the library.</p>
      <div className="flex flex-wrap gap-3">
        <Button asChild size="lg"><Link to="/library">Browse the library</Link></Button>
        <Button asChild size="lg" variant="outline"><Link to="/">Go home</Link></Button>
      </div>
    </div>
  )
}
