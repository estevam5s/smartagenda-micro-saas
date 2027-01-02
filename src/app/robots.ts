import type { MetadataRoute } from 'next'
export default function robots(): MetadataRoute.Robots { return { rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/app', '/api'] }, sitemap: 'https://smart-agenda-micro-saas.vercel.app/sitemap.xml' } }
