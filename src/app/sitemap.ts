import type { MetadataRoute } from 'next'
export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://smart-agenda-micro-saas.vercel.app'; const now = new Date()
  return ['', '/login', '/legal/termos', '/legal/privacidade', '/legal/cookies', '/legal/lgpd'].map((p) => ({ url: base + p, lastModified: now, changeFrequency: 'weekly' as const, priority: p === '' ? 1 : 0.6 }))
}
