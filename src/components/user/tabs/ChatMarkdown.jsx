'use client'

import { memo, useState } from 'react'
import Link from 'next/link'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkBreaks from 'remark-breaks'
import { ExternalLink, Eye, EyeOff, Play } from 'lucide-react'
import hljs from 'highlight.js/lib/core'
import cpp from 'highlight.js/lib/languages/cpp'
import python from 'highlight.js/lib/languages/python'
import javascript from 'highlight.js/lib/languages/javascript'
import java from 'highlight.js/lib/languages/java'
import go from 'highlight.js/lib/languages/go'
import rust from 'highlight.js/lib/languages/rust'
import 'highlight.js/styles/github-dark.css'

for (const [id, grammar] of Object.entries({ cpp, python, javascript, java, go, rust })) {
  hljs.registerLanguage(id, grammar)
}

const profileChat = /^\/u\/[\w.-]+\?tab=chat$/

function safeURL(value, key) {
  if (key === 'href' && profileChat.test(value)) return value
  if (['/chat/dp.svg', '/chat/bfs.svg'].includes(value)) return value
  try {
    const url = new URL(value)
    if (url.protocol === 'https:' && !url.username && !url.password && !url.port) return url.href
  } catch {}
  return ''
}

function videoID(href) {
  const url = new URL(href)
  let id
  if (url.hostname === 'youtu.be') id = url.pathname.slice(1)
  if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'www.youtube-nocookie.com'].includes(url.hostname)) {
    id = url.pathname === '/watch' ? url.searchParams.get('v') : url.pathname.match(/^\/(?:shorts|embed)\/([^/]+)$/)?.[1]
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null
}

function ChatLink({ href, children }) {
  const [play, setPlay] = useState(false)
  if (profileChat.test(href)) return <Link href={href} className="text-primary underline">{children}</Link>
  if (!href || !href.startsWith('https://')) return <>{children}</>
  const id = videoID(href)
  const link = <a href={href} target="_blank" rel="noopener noreferrer" className="break-all text-primary underline">{children}</a>
  if (!id) return link
  return <span className="my-2 block">
    {play
      ? <iframe title="Video educativo de YouTube" src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
          className="aspect-video w-full rounded-lg" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
      : <button type="button" onClick={() => setPlay(true)} className="mb-2 flex w-full items-center justify-center gap-2 rounded-lg bg-primary/10 p-4 text-primary hover:bg-primary/20">
          <Play size={16} /> Reproducir video
        </button>}
    {link}
  </span>
}

function ChatImage({ src, alt }) {
  const [failed, setFailed] = useState(false)
  const [load, setLoad] = useState(false)
  if (!src || failed) return <span>{alt || 'Imagen no disponible'}</span>
  if (!src.startsWith('/chat/') && !load) {
    return <button type="button" onClick={() => setLoad(true)} className="text-primary underline">Mostrar imagen de {new URL(src).hostname}</button>
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt || 'Ilustración'} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} className="h-auto max-h-96 max-w-full rounded-lg object-contain" />
}

function parseProblem(source) {
  let card
  try { card = JSON.parse(source) } catch { return null }
  if (!card || !/^\d+\/[A-Za-z0-9]+$/.test(card.id) || typeof card.name !== 'string' ||
    !Number.isInteger(card.rating) || !Array.isArray(card.tags) || !card.tags.every(t => typeof t === 'string') ||
    card.url !== 'https://codeforces.com/problemset/problem/' + card.id) return null
  return card
}

function withoutLegacyHeading(content) {
  return content.replace(/^\*\*Problemas pendientes según la última sincronización de TrackingCF\*\*\s*(?=```trackingcf-problem)/gm, '')
}

// Always share a spoiler-free link, even after revealing a card locally.
export function copyableMessage(content) {
  return withoutLegacyHeading(content).replace(/^```trackingcf-problem[ \t]*\r?\n([\s\S]*?)(?:^```[ \t]*\r?$|(?![\s\S]))/gm, (_, source) => {
    const card = parseProblem(source)
    return card ? `Codeforces · ${card.id.replace('/', '')} — ${card.name}\n${card.url}` : ''
  }).trim()
}

function ProblemCard({ source }) {
  const [revealed, setRevealed] = useState(false)
  const card = parseProblem(source)
  if (!card) return null
  const Icon = revealed ? EyeOff : Eye
  return (
    <article className="not-prose my-3 rounded-xl border border-primary/25 bg-primary/5 p-3">
      <div className="mb-1 text-xs font-medium text-muted">Codeforces · {card.id.replace('/', '')}</div>
      <strong className="text-base">{card.name}</strong>
      {revealed && (
        <div className="mt-2 space-y-2">
          <strong className="text-sm">Rating {card.rating}</strong>
          <div className="flex flex-wrap gap-1">
            {card.tags.map(tag => <span key={tag} className="rounded bg-surface-elevated px-2 py-1 text-xs">{tag}</span>)}
          </div>
        </div>
      )}
      <button type="button" aria-expanded={revealed} onClick={() => setRevealed(v => !v)}
        className="my-2 flex items-center gap-2 rounded-md border border-hairline bg-surface-card px-2.5 py-2 text-left text-xs font-medium hover:border-primary/50 hover:text-primary">
        <Icon size={15} aria-hidden="true" className="shrink-0" />
        {revealed ? 'Ocultar' : 'Revelar'} dificultad y etiquetas
      </button>
      <a target="_blank" rel="noopener noreferrer" href={card.url} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
        Resolver en Codeforces <ExternalLink size={14} />
      </a>
    </article>
  )
}

function CodeBlock({ node }) {
  const [status, setStatus] = useState('Copiar')
  const code = node.children[0]
  const source = code.children[0]?.value || ''
  const language = code.properties.className?.[0]?.replace(/^language-/, '') || 'text'
  if (language === 'trackingcf-problem') return <ProblemCard source={source} />
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(source)
      setStatus('Copiado')
    } catch { setStatus('Error al copiar') }
    setTimeout(() => setStatus('Copiar'), 1800)
  }
  // Only the highlighter's escaped output is rendered as HTML.
  const html = hljs.getLanguage(language) && hljs.highlight(source, { language }).value
  return <div className="not-prose my-2 overflow-hidden rounded-lg bg-[#0d1117] text-slate-100">
    <div className="flex justify-between gap-3 bg-white/10 px-3 py-2 text-xs">
      <span>{language}</span><button type="button" onClick={copy}>{status}</button>
    </div>
    <pre className="overflow-x-auto p-3 text-xs">{html
      ? <code className="hljs" dangerouslySetInnerHTML={{ __html: html }} />
      : <code>{source}</code>}</pre>
  </div>
}

const components = {
  pre: CodeBlock,
  a: ChatLink,
  img: ChatImage,
  table: ({ children }) => <div className="overflow-x-auto"><table>{children}</table></div>,
}

export default memo(function ChatMarkdown({ content }) {
  return <ReactMarkdown skipHtml urlTransform={safeURL} components={components} remarkPlugins={[remarkGfm, remarkBreaks]}>
    {withoutLegacyHeading(content)}
  </ReactMarkdown>
})
