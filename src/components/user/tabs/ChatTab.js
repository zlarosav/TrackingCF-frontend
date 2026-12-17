'use client'

import { useState, useEffect, useRef, useMemo } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Send, RefreshCcw, Bot, Sparkles, Copy, Check, Lock, ArrowRight, User, ChevronDown, ChevronUp, Maximize2, Minimize2
} from 'lucide-react'
import ChatMarkdown, { copyableMessage } from './ChatMarkdown'
import { useAuth, getAuthHeaders } from '@/lib/auth'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'
const MAX_CHARS = 400

export default function ChatTab({ handle = '' }) {
  const { token, account, isAuthenticated, loading: authLoading } = useAuth()
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [sessionId, setSessionId] = useState(null)
  const [quota, setQuota] = useState(null)
  const [showStarters, setShowStarters] = useState(true)
  const [copiedIdx, setCopiedIdx] = useState(null)
  const scrollContainerRef = useRef(null)
  const [expanded, setExpanded] = useState(false)
  const panelRef = useRef(null)
  const general = !handle
  const sessionKey = `chat_session_${account?.id}_${handle || '@general'}`
  const viewer = account?.tracking_status === 'pending_approval' ? null : account?.tracked_handle

  useEffect(() => {
    const viewport = window.visualViewport
    const resize = () => {
      const panel = panelRef.current
      if (!panel || !viewport) return
      panel.style.setProperty('--chat-height', viewport.height + 'px')
      panel.style.setProperty('--chat-top', viewport.offsetTop + 'px')
      if (!expanded && panel.contains(document.activeElement) && window.innerWidth < 768) {
        panel.scrollIntoView({ block: 'end' })
      }
    }
    resize()
    viewport?.addEventListener('resize', resize)
    viewport?.addEventListener('scroll', resize)
    return () => {
      viewport?.removeEventListener('resize', resize)
      viewport?.removeEventListener('scroll', resize)
    }
  }, [expanded, isAuthenticated, authLoading])

  useEffect(() => {
    if (!expanded) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const close = e => { if (e.key === 'Escape') setExpanded(false) }
    window.addEventListener('keydown', close)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', close)
    }
  }, [expanded])

  const isSelf = Boolean(
    viewer &&
      handle &&
      viewer.toLowerCase() === handle.toLowerCase()
  )

  const starterPrompts = useMemo(() => {
    if (general) return [
      { label: 'Plan de estudio', prompt: 'Ayúdame a crear un plan de programación competitiva según mi nivel.' },
      { label: 'Problema para practicar', prompt: 'Recomiéndame un problema de Codeforces para principiantes.' },
      { label: 'Explicar un algoritmo', prompt: 'Explícame búsqueda binaria con un ejemplo en C++.' },
      { label: 'Revisar código', prompt: 'Quiero que revises mi código. ¿Qué información necesitas?' },
      { label: 'Recursos para aprender', prompt: 'Recomiéndame recursos para empezar en programación competitiva.' },
    ]
    const training = [
      { label: 'Problema pendiente', prompt: `Recomienda un problema de Codeforces que ${handle} aún no haya resuelto, adecuado a su nivel.` },
      { label: 'Recursos para aprender', prompt: `Sugiere recursos verificados, un video o un diagrama para un tema poco practicado por ${handle}.` },
    ]
    if (isSelf) {
      return [
        ...training,
        { label: '📊 Analiza mi perfil a fondo', prompt: 'Analiza mi perfil a fondo: fortalezas, ritmo reciente y qué mejorar primero.' },
        { label: '💎 Dame un consejo millonario', prompt: 'Dame un consejo millonario y directo basado en mi cuello de botella real.' },
        { label: '🎯 Recomiéndame qué practicar', prompt: 'Recomiéndame exactamente qué temas y rango de dificultad practicar esta semana.' },
        { label: '🚀 Plan para subir de rango', prompt: 'Armame un plan concreto de 7 días para subir al siguiente rango en Codeforces.' },
        { label: '🏆 Compárame con el Top 1', prompt: 'Compárame con el Top 1 de la comunidad y dime qué me falta para alcanzarlo.' },
        { label: '🧠 Puntos débiles en tags', prompt: 'Detecta mis puntos débiles en tags clásicos de CP y cómo atacarlos.' },
      ]
    }
    return [
      ...training,
      { label: '📊 Analiza su perfil a fondo', prompt: `Analiza el perfil de ${handle} a fondo: fortalezas, actividad reciente y oportunidades.` },
      { label: '💎 Consejo millonario', prompt: `Dame un consejo millonario para que ${handle} suba su nivel más rápido.` },
      { label: '🎯 Qué debería practicar', prompt: `Recomienda qué temas y rango de rating debería practicar ${handle} esta semana.` },
      { label: '🚀 Plan para subir de rango', prompt: `Crea un plan de 7 días para que ${handle} suba al siguiente rango en Codeforces.` },
      { label: '🏆 Compáralo con el Top 1', prompt: `Compara a ${handle} con el Top 1 de TrackingCF usando sus métricas reales.` },
      { label: '🧠 Puntos débiles en tags', prompt: `Detecta los puntos débiles en tags de ${handle} y qué temas le falta reforzar.` },
    ]
  }, [general, handle, isSelf])

  const welcomeMessage = useMemo(
    () => ({
      role: 'model',
      content: general
        ? 'Puedo explicarte algoritmos, revisar código y ayudarte a elegir ejercicios. Cuéntame qué estás practicando y cuál es tu nivel.'
        : isSelf
          ? `¡Hola **${handle}**! Podemos analizar tu práctica, tu evolución o buscar un problema pendiente para ti.`
          : `Este chat está dedicado a **${handle}**. Puedes preguntar por su progreso, explorar sus fortalezas o buscar un problema para su nivel.`,
      suggestions: [],
    }),
    [general, handle, isSelf]
  )

  useEffect(() => {
    if (!isAuthenticated || !token || !account?.id) return
    let sid = localStorage.getItem(sessionKey)
    if (!sid) {
      sid = `${account.id}_${crypto.randomUUID()}`
      localStorage.setItem(sessionKey, sid)
    }

    let active = true
    ;(async () => {
      try {
        const r = await fetch(`${API_URL}/chat/history/${encodeURIComponent(sid)}?handle=${encodeURIComponent(handle)}`, {
          headers: getAuthHeaders(token),
        })
        const d = await r.json()
        if (!active) return
        if (r.status === 400 && /^[0-9a-f]{20}$/.test(sid)) {
          sid = `${account.id}_${crypto.randomUUID()}`
          localStorage.setItem(sessionKey, sid)
        }
        if (d.quota) setQuota(d.quota)
        if (d.success && Array.isArray(d.history) && d.history.length > 0) {
          setMessages(d.history.map((m) => ({ role: m.role, content: m.message, suggestions: [] })))
          setShowStarters(false)
        } else {
          setMessages([welcomeMessage])
          setShowStarters(true)
        }
      } catch (_) {
        if (active) setMessages([welcomeMessage])
      } finally {
        if (active) setSessionId(sid)
      }
    })()

    return () => {
      active = false
    }
  }, [isAuthenticated, token, handle, account?.id, sessionKey, welcomeMessage])

  useEffect(() => {
    const el = scrollContainerRef.current
    if (!el) return
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [messages, loading, expanded])

  const sendMessage = async (overrideText) => {
    const text = (overrideText ?? input).trim()
    if (!text || !sessionId || !token || loading) return
    if (text.length > MAX_CHARS) return

    setInput('')
    setShowStarters(false)
    // Clear previous suggestions so only the newest AI turn shows interactive quick replies
    setMessages((prev) => [
      ...prev.map((m) => (m.suggestions?.length ? { ...m, suggestions: [] } : m)),
      { role: 'user', content: text },
    ])
    setLoading(true)

    try {
      const r = await fetch(`${API_URL}/chat/message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(token),
        },
        body: JSON.stringify({ sessionId, handle, message: text }),
      })
      const d = await r.json()
      if (d.quota) setQuota(d.quota)

      if (d.success) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'model',
            content: d.response,
            suggestions: Array.isArray(d.suggestions) ? d.suggestions : [],
          },
        ])
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: 'model',
            content: `⚠️ ${d.error || 'No se pudo procesar tu consulta.'}`,
            suggestions: [],
          },
        ])
      }
    } catch (_) {
      setMessages((prev) => [
        ...prev,
        { role: 'model', content: '⚠️ Error de conexión con el servidor de IA.', suggestions: [] },
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleReset = async () => {
    if (!token || !account?.id) return
    if (!confirm('¿Reiniciar esta conversación?')) return
    setLoading(true)
    try {
      const r = await fetch(`${API_URL}/chat/reset`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(token),
        },
        body: JSON.stringify({ sessionId, handle }),
      })
      const d = await r.json()
      if (d.success) {
        const ns = d.newSessionId || `${account.id}_${crypto.randomUUID()}`
        setSessionId(ns)
        localStorage.setItem(sessionKey, ns)
        setMessages([welcomeMessage])
        setShowStarters(true)
      }
    } catch (_) {}
    finally {
      setLoading(false)
    }
  }

  const copyMessage = async (idx, text) => {
    try {
      await navigator.clipboard.writeText(copyableMessage(text))
      setCopiedIdx(idx)
      setTimeout(() => setCopiedIdx((cur) => (cur === idx ? null : cur)), 2000)
    } catch (_) {}
  }

  if (authLoading) {
    return (
      <div className="flex h-[520px] items-center justify-center rounded-xl border border-hairline/60 bg-surface-card text-body-sm text-muted">
        Cargando TrackingCF AI...
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="rounded-xl border border-hairline/60 bg-surface-card p-6 sm:p-8 text-center space-y-5">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 ring-1 ring-primary/20">
          <Sparkles className="h-7 w-7 text-primary" />
        </div>
        <div className="max-w-md mx-auto space-y-1.5">
          <h3 className="text-title-md text-on-surface">TrackingCF AI Coach</h3>
          <p className="text-body-sm text-muted">
            Inicia sesión con tu cuenta para conversar con nuestra IA sobre el perfil de{' '}
            <span className="font-semibold text-on-surface">{handle}</span>, obtener consejos millonarios, detectar tags débiles y recibir planes personalizados.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2 max-w-lg mx-auto opacity-75">
          {['📊 Analiza el perfil', '💎 Consejo millonario', '🎯 Qué practicar hoy', '🏆 Comparar con Top 1'].map((chip) => (
            <span
              key={chip}
              className="rounded-full border border-hairline/60 bg-surface-elevated px-3 py-1 text-caption text-muted"
            >
              {chip}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <Link href="/login">
            <Button className="gap-1.5">
              <Lock className="h-4 w-4" /> Iniciar sesión
            </Button>
          </Link>
          <Link href="/registro">
            <Button variant="secondary" className="gap-1.5">
              Crear cuenta gratis <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  const quotaExhausted = quota !== null && quota.remaining <= 0

  const panel = (
    <div ref={panelRef} className={`flex min-w-0 flex-col overflow-hidden border border-hairline/60 bg-canvas ${expanded
      ? 'fixed inset-x-0 top-[var(--chat-top,0px)] z-[100] h-[var(--chat-height,100dvh)]'
      : 'h-[calc(var(--chat-height,100dvh)-4rem)] rounded-xl md:h-[clamp(780px,92dvh,1400px)]'}`}>
      {/* Header */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-hairline/60 bg-surface-card px-3 py-2.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
            <Sparkles className="h-4 w-4 text-primary" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-body-md font-semibold text-on-surface">TrackingCF AI</span>
              <span className="hidden sm:inline rounded-sm bg-primary/10 text-primary px-1.5 py-0.5 text-[10px] font-semibold">
                Coach
              </span>
            </div>
            <p className="text-[11px] text-muted leading-none mt-0.5">
              {general ? `Chat general · @${account.username}` : isSelf
                ? `Tu asistente personal · @${account.username}`
                : `Analizando el perfil de ${handle}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {quota && (
            <span
              className={`rounded-md px-2 py-1 text-caption font-mono border ${
                quota.remaining <= 3
                  ? 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                  : 'bg-surface-elevated text-muted border-hairline/60'
              }`}
              title="Mensajes disponibles hoy en TrackingCF AI"
            >
              {quota.remaining}/{quota.limit} hoy
            </span>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            disabled={loading || !sessionId}
            className="h-8 text-xs gap-1.5 text-muted hover:text-on-surface"
          >
            <RefreshCcw className="h-3.5 w-3.5" /> <span className="sr-only sm:not-sr-only">Reiniciar</span>
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setExpanded(v => !v)}
            aria-label={expanded ? 'Restaurar chat' : 'Pantalla completa'} title={expanded ? 'Restaurar chat (Esc)' : 'Pantalla completa'}>
            {expanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </Button>
        </div>
      </div>

      {/* Messages area */}
      {general && (
        <div className="shrink-0 border-b border-hairline/60 px-4 py-2 text-xs text-muted">
          {account.tracking_status === 'pending_approval'
            ? 'Tu solicitud de tracking está pendiente. Puedes usar el chat general mientras tanto.'
            : 'Vincula Codeforces para recibir análisis personalizados.'}{' '}
          <Link href="/configuracion" className="text-primary underline">Configuración</Link>
        </div>
      )}
      <div ref={scrollContainerRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 sm:p-4 space-y-4">
        {messages.map((msg, i) => {
          const isLast = i === messages.length - 1
          const hasQuickReplies =
            msg.role === 'model' && isLast && !loading && Array.isArray(msg.suggestions) && msg.suggestions.length > 0

          return (
            <div key={i} className="space-y-2">
              <div className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'model' && (
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <Bot className="h-4 w-4 text-primary" />
                  </div>
                )}

                <div
                  className={`group relative min-w-0 max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm ${
                    msg.role === 'user'
                      ? 'bg-primary text-on-primary rounded-tr-sm'
                      : 'bg-surface-card border border-hairline/60 rounded-tl-sm'
                  }`}
                >
                  {msg.role === 'model' ? (
                    <>
                      <div className="prose prose-sm dark:prose-invert max-w-none break-words prose-p:leading-relaxed prose-ul:my-1.5 prose-li:my-0.5 prose-code:before:content-none prose-code:after:content-none">
                        <ChatMarkdown content={msg.content} />
                      </div>
                      {i > 0 && (
                        <div className="mt-1.5 flex justify-end">
                          <button
                            type="button"
                            onClick={() => copyMessage(i, msg.content)}
                            className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-on-surface transition-colors"
                            title="Copiar respuesta"
                          >
                            {copiedIdx === i ? (
                              <>
                                <Check className="h-3 w-3 text-trading-up" /> Copiado
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" /> Copiar
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="whitespace-pre-wrap break-words">{msg.content}</div>
                  )}
                </div>

                {msg.role === 'user' && (
                  <div className="mt-0.5 shrink-0">
                    {account?.avatar_url ? (
                      <img
                        src={account.avatar_url}
                        alt={account.username}
                        className="h-7 w-7 rounded-full object-cover ring-1 ring-surface-elevated"
                      />
                    ) : (
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-surface-elevated text-muted">
                        <User className="h-3.5 w-3.5" />
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Dynamic Quick Replies recommended by Gemini */}
              {hasQuickReplies && !quotaExhausted && (
                <div className="pl-9 flex flex-wrap gap-1.5">
                  {msg.suggestions.map((sug, sIdx) => (
                    <button
                      key={sIdx}
                      type="button"
                      onClick={() => sendMessage(sug)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-primary/35 bg-primary/5 hover:bg-primary/15 px-3 py-1.5 text-xs font-medium text-on-surface transition-colors text-left"
                    >
                      <Sparkles className="h-3 w-3 text-primary shrink-0" />
                      <span>{sug}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )
        })}

        {loading && (
          <div className="flex gap-2.5 items-center">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 animate-pulse">
              <Bot className="h-4 w-4 text-primary" />
            </div>
            <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm bg-surface-card px-4 py-3 border border-hairline/60">
              <span className="h-2 w-2 animate-bounce rounded-full bg-primary/70 [animation-delay:0ms]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-primary/70 [animation-delay:150ms]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-primary/70 [animation-delay:300ms]" />
            </div>
          </div>
        )}
      </div>

      {/* Starter quick-action chips */}
      {showStarters && !quotaExhausted && (
        <div className="max-h-[24%] shrink-0 overflow-y-auto border-t border-hairline/60 bg-surface-card/80 px-4 py-2.5">
          <p className="text-[11px] uppercase tracking-wider text-muted font-medium mb-2">
            Acciones rápidas
          </p>
          <div className="flex flex-wrap gap-1.5">
            {starterPrompts.map((item, idx) => (
              <button
                key={idx}
                type="button"
                disabled={loading}
                onClick={() => sendMessage(item.prompt)}
                className="rounded-full border border-hairline/60 bg-canvas hover:border-primary/50 hover:bg-primary/5 px-3 py-1.5 text-xs font-medium text-body hover:text-on-surface transition-colors disabled:opacity-40"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input footer */}
      <div className="shrink-0 border-t border-hairline/60 bg-surface-card px-3 py-3">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            sendMessage()
          }}
          className="flex items-center gap-2"
        >
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setShowStarters((s) => !s)}
            className="h-9 w-9 text-muted shrink-0"
            title={showStarters ? 'Ocultar acciones rápidas' : 'Mostrar acciones rápidas'}
          >
            {showStarters ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </Button>
          <div className="relative min-w-0 flex-1">
            <Input
              value={input}
              maxLength={MAX_CHARS}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                quotaExhausted
                  ? 'Alcanzaste tu límite diario de consultas. Vuelve mañana.'
                  : general ? 'Pregunta sobre programación competitiva…' : isSelf ? 'Pregunta sobre tu progreso…' : `Pregunta sobre ${handle}…`
              }
              disabled={loading || quotaExhausted || !sessionId}
              className="h-9 text-base md:text-sm pr-14"
            />
            {input.length > 300 && (
              <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono text-muted">
                {input.length}/{MAX_CHARS}
              </span>
            )}
          </div>
          <Button
            type="submit"
            disabled={loading || quotaExhausted || !input.trim()}
            size="icon"
            className="h-9 w-9 shrink-0"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  )
  return expanded ? createPortal(panel, document.body) : panel
}
