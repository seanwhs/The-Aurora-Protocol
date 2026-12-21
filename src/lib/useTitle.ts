import { useEffect } from 'react'
import { siteConfig } from '@/site.config'

export function useTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${siteConfig.name}` : `${siteConfig.name}: ${siteConfig.tagline}`
  }, [title])
}
