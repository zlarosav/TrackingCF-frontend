'use client'
import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Menu, X, User, Settings, LogOut, ChevronDown, Clock, Shield } from "lucide-react"
import { HeaderLogo } from "@/components/HeaderLogo"
import { ThemeToggle } from "@/components/ThemeToggle"
import { NotificationBell } from "@/components/NotificationBell"
import { useAuth } from "@/lib/auth"

const navItems = [
  { href: "/", label: "Inicio" },
  { href: "/contests", label: "Contests" },
  { href: "/resources", label: "Recursos" },
  { href: "/community", label: "Comunidad" },
  { href: null, label: "Chat IA" },
  { href: "/about", label: "Acerca de" },
]

export function SiteHeader() {
  const [isOpen, setIsOpen] = React.useState(false)
  const [menuOpen, setMenuOpen] = React.useState(false)
  const close = () => { setIsOpen(false); setMenuOpen(false) }
  const pathname = usePathname()
  const router = useRouter()
  const { account, isAuthenticated, loading, logout } = useAuth()
  const menuRef = React.useRef(null)
  const chatNotice = React.useRef(null)
  const openChat = () => {
    close()
    if (!isAuthenticated || !account?.username) {
      chatNotice.current?.showModal()
      return
    }
    const path = `/u/${encodeURIComponent(account.username)}`
    if (pathname === path && new URLSearchParams(window.location.search).get('tab') === 'chat') {
      document.getElementById('profile-chat')?.scrollIntoView({ block: 'start' })
      return
    }
    router.push(`${path}?tab=chat`)
  }

  React.useEffect(() => {
    const onDocClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener("mousedown", onDocClick)
    return () => document.removeEventListener("mousedown", onDocClick)
  }, [])

  const handleLogout = () => {
    logout()
    close()
    router.push("/")
  }

  return (
    <header className="sticky top-0 z-50 w-full bg-canvas border-b border-hairline/60" style={{ height: 64 }}>
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 sm:px-8">
        <div className="flex items-center gap-6 lg:gap-8">
          <Link href="/" onClick={close} className="flex items-center">
            <HeaderLogo />
          </Link>
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map(({ href, label }) => {
              if (!href) return (
                <button key={label} type="button" disabled={loading} onClick={openChat}
                  className="px-2.5 py-1.5 text-nav-link text-body hover:text-on-surface rounded-sm whitespace-nowrap">
                  {label}
                </button>
              )
              const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href)
              return (
                <Link
                  key={href}
                  href={href}
                  className={`px-2.5 py-1.5 text-nav-link text-body hover:text-on-surface transition-colors rounded-sm whitespace-nowrap ${isActive ? 'text-on-surface font-semibold' : ''}`}
                >
                  {label}
                </Link>
              )
            })}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <NotificationBell />
          <ThemeToggle />

          {!loading && !isAuthenticated && (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                href="/login"
                className="inline-flex items-center justify-center h-9 px-3.5 text-body-sm font-medium text-body hover:text-on-surface hover:bg-surface-elevated rounded-md transition-colors"
              >
                Ingresar
              </Link>
              <Link
                href="/registro"
                className="inline-flex items-center justify-center h-9 px-4 bg-primary text-on-primary text-btn rounded-md hover:bg-primary-active transition-colors btn-active"
              >
                Registrarse
              </Link>
            </div>
          )}

          {!loading && isAuthenticated && account && (
            <div className="relative hidden sm:block" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                className="inline-flex items-center gap-2 h-9 px-2.5 rounded-md bg-surface-card border border-hairline/60 hover:border-primary/50 text-body-sm font-medium text-on-surface transition-colors"
              >
                {account.avatar_url ? (
                  <img
                    src={account.avatar_url}
                    alt={account.username}
                    className="h-6 w-6 rounded-full object-cover ring-1 ring-surface-elevated shrink-0"
                  />
                ) : (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/15 text-primary text-caption font-bold shrink-0">
                    {account.username?.charAt(0)?.toUpperCase() || "U"}
                  </span>
                )}
                <span className="max-w-[110px] truncate">{account.username}</span>
                {account.tracking_status === "pending_approval" && (
                  <span title="Tracking pendiente de aprobación" className="h-2 w-2 rounded-full bg-amber-400" />
                )}
                <ChevronDown className="h-3.5 w-3.5 text-muted" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl bg-surface-card border border-hairline/60 shadow-lg py-1.5 z-50">
                  <div className="px-3 py-2 border-b border-hairline/60">
                    <p className="text-body-sm font-semibold text-on-surface truncate">@{account.username}</p>
                    {account.tracking_status === "pending_approval" && (
                      <p className="inline-flex items-center gap-1 text-[11px] text-amber-500 mt-0.5">
                        <Clock className="h-3 w-3" /> Tracking pendiente
                      </p>
                    )}
                    {account.tracking_status === "approved" && (
                      <p className="text-[11px] text-trading-up mt-0.5">Tracking activo</p>
                    )}
                  </div>
                  <Link
                    href="/configuracion"
                    onClick={close}
                    className="flex items-center gap-2 px-3 py-2 text-body-sm text-body hover:text-on-surface hover:bg-surface-elevated transition-colors"
                  >
                    <Settings className="h-4 w-4 text-muted" /> Configuración
                  </Link>
                  <Link
                    href={`/u/${account.username}`}
                    onClick={close}
                    className="flex items-center gap-2 px-3 py-2 text-body-sm text-body hover:text-on-surface hover:bg-surface-elevated transition-colors"
                  >
                    <User className="h-4 w-4 text-muted" /> Mi perfil público
                  </Link>
                  {account.is_admin && (
                    <Link
                      href="/consola"
                      onClick={close}
                      className="flex items-center gap-2 px-3 py-2 text-body-sm text-primary font-medium hover:bg-primary/10 transition-colors"
                    >
                      <Shield className="h-4 w-4" /> Consola Admin
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 text-body-sm text-trading-down hover:bg-trading-down/10 transition-colors"
                  >
                    <LogOut className="h-4 w-4" /> Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            className="lg:hidden flex items-center justify-center h-10 w-10 text-body hover:text-on-surface"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Menú"
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {isOpen && (
        <div className="lg:hidden border-t border-hairline/60 bg-canvas">
          <nav className="mx-auto max-w-[1440px] flex flex-col gap-0.5 px-5 py-3">
            {navItems.map(({ href, label }) => href ? (
              <Link
                key={href}
                href={href}
                onClick={close}
                className="px-3 py-2.5 text-body-md text-body hover:text-on-surface hover:bg-surface-card rounded-md transition-colors"
              >
                {label}
              </Link>
            ) : (
              <button key={label} type="button" disabled={loading} onClick={openChat}
                className="px-3 py-2.5 text-left text-body-md text-body hover:text-on-surface hover:bg-surface-card rounded-md">
                {label}
              </button>
            ))}
            <div className="mt-2 pt-2 border-t border-hairline/60 flex flex-col gap-1">
              {!loading && !isAuthenticated && (
                <>
                  <Link
                    href="/login"
                    onClick={close}
                    className="px-3 py-2.5 text-body-md text-body hover:text-on-surface hover:bg-surface-card rounded-md transition-colors"
                  >
                    Ingresar
                  </Link>
                  <Link
                    href="/registro"
                    onClick={close}
                    className="px-3 py-2.5 text-body-md font-semibold text-primary hover:bg-primary/10 rounded-md transition-colors"
                  >
                    Registrarse
                  </Link>
                </>
              )}
              {!loading && isAuthenticated && account && (
                <>
                  <Link
                    href="/configuracion"
                    onClick={close}
                    className="px-3 py-2.5 text-body-md text-body hover:text-on-surface hover:bg-surface-card rounded-md transition-colors"
                  >
                    Configuración (@{account.username})
                  </Link>
                  <Link
                    href={`/u/${account.username}`}
                    onClick={close}
                    className="px-3 py-2.5 text-body-md text-body hover:text-on-surface hover:bg-surface-card rounded-md transition-colors"
                  >
                    Mi perfil público
                  </Link>
                  {account.is_admin && (
                    <Link
                      href="/consola"
                      onClick={close}
                      className="px-3 py-2.5 text-body-md font-semibold text-primary hover:bg-primary/10 rounded-md transition-colors"
                    >
                      Consola Admin
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="text-left px-3 py-2.5 text-body-md text-trading-down hover:bg-trading-down/10 rounded-md transition-colors"
                  >
                    Cerrar sesión
                  </button>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
      <dialog ref={chatNotice} aria-labelledby="chat-access-title"
        className="m-auto w-[min(92vw,26rem)] rounded-xl border border-hairline bg-surface-card p-6 text-on-surface shadow-xl backdrop:bg-black/60">
        <div className="flex items-center justify-between gap-2">
          <h2 id="chat-access-title" className="text-lg font-semibold">Accede a Chat IA</h2>
          <button type="button" aria-label="Cerrar" onClick={() => chatNotice.current.close()}><X size={18} /></button>
        </div>
        <p className="my-4 text-sm text-body">Necesitas una cuenta de TrackingCF para conversar con nuestro asistente de programación competitiva.</p>
        <div className="flex flex-wrap gap-2 text-sm">
          <Link href="/login" onClick={() => chatNotice.current.close()} className="rounded-md border border-hairline px-3 py-2">Iniciar sesión</Link>
          <Link href="/registro" onClick={() => chatNotice.current.close()} className="rounded-md bg-primary px-3 py-2 font-medium text-on-primary">Registrarme</Link>
        </div>
      </dialog>
    </header>
  )
}
