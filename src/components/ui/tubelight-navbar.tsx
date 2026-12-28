import { useState } from "react"
import { motion } from "framer-motion"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { cn } from "@/lib/utils"
import { useAuth } from "@/contexts/AuthContext"
import { BrandLogo } from "@/components/BrandLogo"
import { Icon3D, type Icon3DName } from "@/components/Icon3D"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"

export interface NavItem {
  name: string
  url: string
  icon: Icon3DName
  shortName?: string
  /** The app's main action: big round button in the middle of the bar. */
  isCenter?: boolean
  /** Opens the "Mais" sheet instead of navigating. */
  isMenu?: boolean
}

interface NavBarProps {
  items: NavItem[]
  className?: string
}

/**
 * Every area that is not in the bottom bar lives here.
 * Rule: every new user-facing route of the app gets an entry in this list.
 */
const moreMenuItems = [
  { name: 'Estudo Bíblico', url: '/estudo', icon: 'estudo-biblico' as Icon3DName },
  { name: 'Amigo Divino', url: '/amigodivino', icon: 'amigo-divino' as Icon3DName },
  { name: 'Devocional', url: '/devocional', icon: 'devocional' as Icon3DName },
  { name: 'Orações', url: '/oracoes', icon: 'oracoes' as Icon3DName },
  { name: 'Terço', url: '/terco', icon: 'terco' as Icon3DName },
  { name: 'Liturgia', url: '/liturgia', icon: 'liturgia' as Icon3DName },
  { name: 'Comunhão e Crisma', url: '/sacramentos', icon: 'sacramentos' as Icon3DName },
  { name: 'Bíbliafy', url: '/audiofy', icon: 'bibliafy' as Icon3DName },
  { name: 'Colorir', url: '/colorir', icon: 'colorir' as Icon3DName },
  { name: 'Games', url: '/games', icon: 'games' as Icon3DName },
  { name: 'Comunidade', url: '/comunidade', icon: 'comunidade' as Icon3DName },
  { name: 'Meu Perfil', url: '/profile', icon: 'perfil' as Icon3DName },
  { name: 'Sobre', url: '/sobre', icon: 'sobre' as Icon3DName },
  { name: 'Política Família', url: '/politica-familia', icon: 'politica-familia' as Icon3DName },
  { name: 'Termos de Uso', url: '/termos-de-uso', icon: 'termos' as Icon3DName },
]

const isOnRoute = (pathname: string, url: string) =>
  url === '/' ? pathname === '/' : pathname === url || pathname.startsWith(`${url}/`)

const vibrate = () => {
  if ('vibrate' in navigator && window.innerWidth < 768) navigator.vibrate(10)
}

/** Water drop behind the active item; it slides to the next item on navigation. */
function ActiveDrop() {
  return (
    <motion.span
      layoutId="nav-water-drop"
      aria-hidden="true"
      className="water-drop absolute inset-x-1 inset-y-1.5 -z-10 rounded-full"
      transition={{ type: "spring", stiffness: 420, damping: 30, mass: 0.8 }}
    />
  )
}

export function NavBar({ items, className }: NavBarProps) {
  const { pathname } = useLocation()
  const [moreOpen, setMoreOpen] = useState(false)
  const inMoreArea = moreMenuItems.some((m) => isOnRoute(pathname, m.url)) || isOnRoute(pathname, '/admin')

  return (
    <>
      <nav
        aria-label="Navegação principal"
        className={cn(
          "water-glass water-lens fixed inset-x-3 z-50 mx-auto max-w-md rounded-full",
          className,
        )}
        style={{ bottom: 'max(0.5rem, calc(env(safe-area-inset-bottom) - 0.75rem))' }}
      >
        <div className="grid h-16 grid-cols-5 items-center px-1">
          {items.map((item) => {
            const label = item.shortName || item.name

            if (item.isMenu) {
              const active = moreOpen || inMoreArea
              return (
                <button
                  type="button"
                  key={item.name}
                  aria-haspopup="dialog"
                  aria-expanded={moreOpen}
                  onClick={() => { setMoreOpen(true); vibrate() }}
                  className={cn(
                    "relative isolate flex h-full min-w-0 flex-col items-center justify-center gap-1 transition-colors",
                    active ? "text-progress-strong" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {active && <ActiveDrop />}
                  <Icon3D name={item.icon} loading="eager" className={cn("-my-0.5 size-8 transition-transform", active && "scale-110")} />
                  <span className="text-[11px] font-semibold leading-none">{label}</span>
                </button>
              )
            }

            const active = isOnRoute(pathname, item.url)

            if (item.isCenter) {
              return (
                <Link
                  key={item.name}
                  to={item.url}
                  aria-current={active ? "page" : undefined}
                  onClick={vibrate}
                  className="relative isolate flex h-full flex-col items-center justify-center gap-1"
                >
                  {active && <ActiveDrop />}
                  <span
                    className={cn(
                      "-mt-7 grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-[0_10px_24px_-10px_hsl(var(--primary)/0.8)] ring-4 ring-white/90 transition-transform active:scale-95",
                      active && "ring-progress/70",
                    )}
                  >
                    <Icon3D name={item.icon} loading="eager" className="size-10" />
                  </span>
                  <span
                    className={cn(
                      "text-[11px] font-semibold leading-none",
                      active ? "text-progress-strong" : "text-muted-foreground",
                    )}
                  >
                    {label}
                  </span>
                </Link>
              )
            }

            return (
              <Link
                key={item.name}
                to={item.url}
                aria-current={active ? "page" : undefined}
                onClick={vibrate}
                className={cn(
                  "relative isolate flex h-full min-w-0 flex-col items-center justify-center gap-1 transition-colors",
                  active ? "text-progress-strong" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {active && <ActiveDrop />}
                <Icon3D name={item.icon} loading="eager" className={cn("-my-0.5 size-8 transition-transform", active && "scale-110")} />
                <span className="max-w-[72px] truncate text-[11px] font-semibold leading-none">{label}</span>
              </Link>
            )
          })}
        </div>
      </nav>

      <MoreSheet open={moreOpen} onOpenChange={setMoreOpen} />
    </>
  )
}

/** "Mais" sheet: every other area as icon + name, plus admin and sign in/out. */
function MoreSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, isAdmin, signOut } = useAuth()

  const go = (url: string) => {
    onOpenChange(false)
    vibrate()
    navigate(url)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="water-glass bg-white/70 max-h-[85vh] overflow-y-auto rounded-t-3xl border-x-0 border-b-0 px-4 pt-4 pb-[calc(env(safe-area-inset-bottom)+1rem)]"
      >
        <SheetTitle className="sr-only">Mais áreas do app</SheetTitle>
        <SheetDescription className="sr-only">Escolha uma área para abrir.</SheetDescription>
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-foreground/15" aria-hidden />
        <div className="mb-4 flex justify-center">
          <BrandLogo className="h-8" />
        </div>

        <div className="mx-auto grid max-w-2xl grid-cols-4 gap-1 sm:grid-cols-6">
          {moreMenuItems.map((item) => {
            const current = isOnRoute(pathname, item.url)
            return (
              <button
                type="button"
                key={item.url}
                onClick={() => go(item.url)}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center gap-1.5 rounded-2xl px-1 py-2.5 text-center transition-colors active:scale-95",
                  current ? "bg-progress-soft text-progress-strong" : "text-foreground hover:bg-foreground/5",
                )}
              >
                <Icon3D name={item.icon} />
                <span className="text-[11px] font-medium leading-tight">{item.name}</span>
              </button>
            )
          })}
        </div>

        <div className="mx-auto mt-4 flex max-w-2xl flex-col gap-2 border-t border-foreground/10 pt-4">
          {isAdmin && (
            <button
              type="button"
              onClick={() => go('/admin')}
              className="flex h-10 items-center justify-center gap-2 rounded-full border border-foreground/10 bg-white/70 text-sm font-medium text-foreground"
            >
              <Icon3D name="topo-painel" className="size-[22px]" /> Painel Admin
            </button>
          )}
          {user ? (
            <button
              type="button"
              onClick={async () => { onOpenChange(false); await signOut() }}
              className="flex h-10 items-center justify-center gap-2 rounded-full border border-destructive/30 bg-white/70 text-sm font-medium text-destructive"
            >
              <Icon3D name="topo-sair" className="size-[22px]" /> Sair da conta
            </button>
          ) : (
            <Link
              to="/login"
              onClick={() => onOpenChange(false)}
              className="flex h-10 items-center justify-center gap-2 rounded-full bg-primary text-sm font-medium text-primary-foreground"
            >
              <Icon3D name="topo-entrar" className="size-[22px]" /> Entrar
            </Link>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
