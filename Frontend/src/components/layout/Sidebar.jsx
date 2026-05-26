import { Link, useLocation, useNavigate } from "react-router-dom"
import { useState, useEffect } from "react"
import { 
  Zap, 
  LayoutDashboard, 
  History, 
  Settings, 
  LogOut,
  HelpCircle
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/Button"

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Nueva Optimización", href: "/optimizar", icon: Zap },
  { name: "Historial", href: "/historial", icon: History },
  { name: "Configuración", href: "/configuracion", icon: Settings },
]

export function Sidebar() {
  const location = useLocation()
  const navigate = useNavigate()
  const pathname = location.pathname
  const [user, setUser] = useState(null)

  useEffect(() => {
    const u = localStorage.getItem('user')
    if (u) {
      setUser(JSON.parse(u))
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/')
  }

  const initials = user?.nombre ? user.nombre.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'U'

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-primary text-primary-foreground">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-primary-foreground/20">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary-foreground">
          <Zap className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-primary-foreground">EnergíaÓptima</h1>
          <p className="text-xs text-primary-foreground/70">Córdoba, Colombia</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        {navigation.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
          return (
            <Link
              key={item.name}
              to={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary-foreground/20 text-primary-foreground font-bold"
                  : "text-primary-foreground/70 hover:bg-primary-foreground/10 hover:text-primary-foreground"
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.name}
            </Link>
          )
        })}
      </nav>

      {/* Help Section */}
      <div className="px-4 pb-4">
        <div className="p-4 rounded-xl bg-primary-foreground/10 border border-primary-foreground/20">
          <div className="flex items-center gap-3 mb-3">
            <HelpCircle className="w-5 h-5 text-primary-foreground" />
            <span className="text-sm font-medium">¿Necesitas ayuda?</span>
          </div>
          <p className="text-xs text-primary-foreground/70 mb-3">
            Aprende a optimizar tu consumo con nuestras guías.
          </p>
          <Button variant="outline" size="sm" className="w-full text-xs text-primary bg-primary-foreground hover:bg-primary-foreground/90 border-transparent">
            Ver tutoriales
          </Button>
        </div>
      </div>

      {/* User Profile */}
      <div className="px-4 py-4 border-t border-primary-foreground/20">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary-foreground text-primary font-bold">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.nombre || "Usuario"}</p>
            <p className="text-xs text-primary-foreground/70 truncate">Estrato {user?.estrato || 2} · {user?.municipio || "Ciudad"}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={handleLogout} className="text-primary-foreground/80 hover:bg-primary-foreground/20 hover:text-primary-foreground">
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </aside>
  )
}

export function MobileHeader() {
  const [user, setUser] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    const u = localStorage.getItem('user')
    if (u) {
      setUser(JSON.parse(u))
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/')
  }

  const initials = user?.nombre ? user.nombre.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'U'

  return (
    <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-primary text-primary-foreground border-b border-primary-foreground/20">
      <div className="flex items-center gap-2">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary-foreground">
          <Zap className="w-5 h-5 text-primary" />
        </div>
        <span className="font-bold">EnergíaÓptima</span>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary-foreground text-primary text-xs font-bold">
          {initials}
        </div>
        <Button variant="ghost" size="icon" onClick={handleLogout} className="text-primary-foreground hover:bg-primary-foreground/20 w-8 h-8 rounded-full">
          <LogOut className="w-4 h-4" />
        </Button>
      </div>
    </header>
  )
}

export function MobileNav() {
  const location = useLocation()
  const pathname = location.pathname

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-background text-foreground border-t border-border z-50">
      <div className="flex justify-around py-2">
        {navigation.slice(0, 4).map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
          return (
            <Link
              key={item.name}
              to={item.href}
              className={cn(
                "flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-colors",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              )}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{item.name.split(" ")[0]}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
