import { Link } from 'react-router'
import { useTitle } from '@/lib/useTitle'
import { siteConfig } from '@/site.config'

export default function About() {
  useTitle('About this site')
  return (
    <div className="mx-auto max-w-3xl space-y-10 px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl font-black sm:text-5xl">About this site</h1>
      <section className="space-y-3 text-lg">
        <p>{siteConfig.name} is the home of a nine-movement novel and manual by {siteConfig.author}, the companion workbook that goes with it, and a playable drill. The books ask nine questions, one lens each, and the lenses add up to a house: a door you own, a key you can revoke, a ledger you can read.</p>
        <p>It is free, has no accounts, and does not track you. Your reading position, display choices, scorecard and best drill result are stored only in your own browser.</p>
      </section>
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-extrabold">Making it easier to read</h2>
        <ul className="list-disc space-y-2 pl-6 text-lg">
          <li>Switch between <strong>light</strong>, <strong>dark</strong> and <strong>your device’s setting</strong>, and use the three <strong>A</strong> buttons to enlarge text.</li>
          <li><strong>High contrast</strong> gives black on white (or white on black) with heavier outlines.</li>
          <li>The drill is playable with the keyboard (WASD or arrow keys, E to enter a gate), with touch (on-screen stick) or with the mouse (click to walk). A <strong>text-only mode</strong> turns the 3D room into a plain list of gates.</li>
        </ul>
      </section>
      <section className="space-y-3 text-lg">
        <h2 className="font-display text-2xl font-extrabold">Sample data</h2>
        <p>All datasets in the series are synthetic fixtures. The names are the novels’ characters, and no real personal data is used anywhere, including in this site’s drill.</p>
      </section>
      <p><Link to="/library" className="text-link text-lg font-bold">Browse the library</Link></p>
    </div>
  )
}
