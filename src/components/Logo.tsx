import { Link } from 'react-router'
import { siteConfig } from '@/site.config'

export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link to="/" className={`flex items-center gap-3 no-underline ${className}`} aria-label={`${siteConfig.name}, home`}>
      <svg aria-hidden viewBox="0 0 64 64" className="size-10 shrink-0 rounded-lg">
        <rect width="64" height="64" rx="14" fill="#080d1b" />
        <path d="M8 44 C 20 14, 30 16, 40 30 S 54 40, 58 20" fill="none" stroke="#2fe0b0" strokeWidth="6" strokeLinecap="round" />
        <path d="M6 52 C 20 28, 34 26, 44 40 S 54 48, 60 34" fill="none" stroke="#8b7cf8" strokeWidth="5" strokeLinecap="round" opacity="0.9" />
      </svg>
      <span className="font-display text-lg leading-tight font-bold whitespace-nowrap">{siteConfig.name}</span>
    </Link>
  )
}
