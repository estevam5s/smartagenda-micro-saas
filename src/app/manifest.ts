import type { MetadataRoute } from 'next'
export default function manifest(): MetadataRoute.Manifest {
  return { name: 'SmartAgenda — Gestão para barbearias e salões', short_name: 'SmartAgenda', description: 'Agendamento online, agenda, clientes e financeiro para barbearias e salões.', start_url: '/', display: 'standalone', background_color: '#0a0f18', theme_color: '#0ea5e9', icons: [{ src: '/icon.png', sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: '/icon.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' }] }
}
