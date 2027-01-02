import Link from 'next/link'
export default function NotFound() {
  return (<main className="grid min-h-screen place-items-center bg-[#0a0f18] px-6 text-center text-slate-200"><div><p className="bg-gradient-to-br from-sky-400 to-sky-600 bg-clip-text text-7xl font-black text-transparent">404</p><h1 className="mt-4 text-2xl font-bold text-white">Página não encontrada</h1><p className="mt-2 text-slate-400">A página que você procura não existe ou foi movida.</p><Link href="/" className="mt-8 inline-block rounded-lg bg-sky-600 px-6 py-3 font-medium text-white transition-transform hover:scale-105">Voltar ao início</Link></div></main>)
}
