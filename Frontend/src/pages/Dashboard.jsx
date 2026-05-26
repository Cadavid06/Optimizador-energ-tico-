import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { 
  Zap, 
  TrendingDown, 
  Wallet, 
  Clock,
  ArrowRight,
  ChevronRight,
  Lightbulb,
  Target,
  Calendar
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { api } from "@/services/api"

const consejos = [
  {
    icono: Lightbulb,
    titulo: "Cambia a LED",
    descripcion: "Las bombillas LED consumen hasta 80% menos energía que las incandescentes.",
  },
  {
    icono: Clock,
    titulo: "Horarios inteligentes",
    descripcion: "Usa electrodomésticos de alto consumo en horarios de menor demanda.",
  },
  {
    icono: Target,
    titulo: "Mantén el subsidio",
    descripcion: "Estrato 2 tiene subsidio hasta 173 kWh/mes. ¡No lo pierdas!",
  },
]

export function Dashboard() {
  const [historial, setHistorial] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [user, setUser] = useState(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const u = JSON.parse(localStorage.getItem('user'))
        setUser(u)
        const data = await api.getHistorial()
        setHistorial(data)
      } catch (err) {
        console.error("Error cargando historial", err)
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [])

  if (isLoading) {
    return <div className="p-8">Cargando dashboard...</div>
  }

  const ultimaOptimizacion = historial.length > 0 ? historial[0] : null
  const ahorroTotal = historial.reduce((acc, item) => acc + item.ahorro_cop, 0)
  
  const reduccionPromedio = historial.length > 0 ? Math.round(
    historial.reduce((acc, item) => 
      acc + ((item.consumo_actual_kwh - item.consumo_optimizado_kwh) / item.consumo_actual_kwh) * 100
    , 0) / historial.length
  ) : 0

  // Format data for chart (reverse to show chronological order)
  const chartData = [...historial].reverse().slice(-4).map(item => {
    const date = new Date(item.fecha)
    const month = date.toLocaleString('es-ES', { month: 'short' })
    return {
      mes: month.charAt(0).toUpperCase() + month.slice(1),
      consumo: Math.round(item.consumo_optimizado_kwh),
      ahorro: Math.round(item.ahorro_cop)
    }
  })

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground">
            ¡Hola, {user?.nombre ? user.nombre.split(' ')[0] : 'Usuario'}! 👋
          </h1>
          <p className="text-muted-foreground mt-1">
            Veamos cómo va tu consumo energético este mes.
          </p>
        </div>
        <Link to="/optimizar">
          <Button size="lg" className="w-full lg:w-auto">
            <Zap className="w-5 h-5 mr-2" />
            Nueva optimización
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </Link>
      </div>

      {historial.length === 0 ? (
        <Card className="bg-muted/30 border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Zap className="w-12 h-12 text-muted-foreground mb-4 opacity-50" />
            <h2 className="text-xl font-semibold mb-2">Aún no tienes optimizaciones</h2>
            <p className="text-muted-foreground mb-6 max-w-md">
              Ingresa los datos de tu recibo y tus electrodomésticos para empezar a ahorrar energía y dinero.
            </p>
            <Link to="/optimizar">
              <Button>Comenzar a optimizar</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-card">
              <CardContent className="p-4 lg:p-6">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
                    <Wallet className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs lg:text-sm text-muted-foreground">Ahorro total</p>
                    <p className="text-lg lg:text-2xl font-bold text-foreground">
                      ${ahorroTotal.toLocaleString()}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card">
              <CardContent className="p-4 lg:p-6">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-chart-3/20">
                    <TrendingDown className="w-5 h-5 text-chart-3" />
                  </div>
                  <div>
                    <p className="text-xs lg:text-sm text-muted-foreground">Reducción</p>
                    <p className="text-lg lg:text-2xl font-bold text-foreground">
                      -{reduccionPromedio}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card">
              <CardContent className="p-4 lg:p-6">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-chart-1/20">
                    <Zap className="w-5 h-5 text-chart-1" />
                  </div>
                  <div>
                    <p className="text-xs lg:text-sm text-muted-foreground">Último consumo</p>
                    <p className="text-lg lg:text-2xl font-bold text-foreground">
                      {ultimaOptimizacion.consumo_optimizado_kwh} kWh
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card">
              <CardContent className="p-4 lg:p-6">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-chart-5/20">
                    <Calendar className="w-5 h-5 text-chart-5" />
                  </div>
                  <div>
                    <p className="text-xs lg:text-sm text-muted-foreground">Optimizaciones</p>
                    <p className="text-lg lg:text-2xl font-bold text-foreground">
                      {historial.length}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Grid */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Chart */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-lg">Evolución del consumo</CardTitle>
                <CardDescription>Consumo optimizado en kWh</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorConsumo" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="oklch(0.55 0.18 155)" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="oklch(0.55 0.18 155)" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0.02 155)" />
                      <XAxis 
                        dataKey="mes" 
                        stroke="oklch(0.5 0.02 155)"
                        fontSize={12}
                      />
                      <YAxis 
                        stroke="oklch(0.5 0.02 155)"
                        fontSize={12}
                      />
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: "oklch(1 0 0)",
                          border: "1px solid oklch(0.9 0.02 155)",
                          borderRadius: "8px",
                          boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)"
                        }}
                        formatter={(value) => [`${value} kWh`, "Consumo"]}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="consumo" 
                        stroke="oklch(0.55 0.18 155)" 
                        strokeWidth={2}
                        fillOpacity={1} 
                        fill="url(#colorConsumo)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Consejos */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Consejos de ahorro</CardTitle>
                <CardDescription>Recomendaciones para tu hogar</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {consejos.map((consejo, index) => (
                  <div key={index} className="flex gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                    <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10 shrink-0">
                      <consejo.icono className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{consejo.titulo}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{consejo.descripcion}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Recent Optimizations */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg">Últimas optimizaciones</CardTitle>
                <CardDescription>Historial de tus planes de ahorro</CardDescription>
              </div>
              <Link to="/historial">
                <Button variant="ghost" size="sm" className="text-primary">
                  Ver todo
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {historial.slice(0, 3).map((item) => (
                  <div 
                    key={item.id} 
                    className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10">
                        <Zap className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">
                          {new Date(item.fecha).toLocaleDateString("es-CO", { 
                            month: "long", 
                            year: "numeric" 
                          })}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {item.consumo_actual_kwh} → {item.consumo_optimizado_kwh} kWh
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-primary">
                        +${item.ahorro_cop.toLocaleString()}
                      </p>
                      <p className="text-xs text-muted-foreground">ahorro</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
