import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { api } from "@/services/api"
import { CheckCircle2, TrendingDown, Zap, Wallet, Download, Share2, History, Home, ArrowRight, ArrowDown } from "lucide-react"
import Swal from 'sweetalert2'

export function Resultados() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await api.getOptimizacionById(id)
        setData(result)
      } catch (err) {
        console.error("Error al cargar resultados:", err)
        Swal.fire('Error', 'No se pudo cargar el plan de optimización.', 'error')
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [id])

  if (isLoading) {
    return <div className="p-8 text-center text-muted-foreground flex items-center justify-center h-64">Cargando resultados...</div>
  }

  if (!data) {
    return <div className="p-8 text-center text-red-500">Error al cargar datos</div>
  }

  // Cálculos derivados
  const isSubsidio = data.consumo_optimizado_kwh <= data.umbral_kwh
  const reduccionPorcentaje = data.consumo_actual_kwh > 0 
    ? Math.round(((data.consumo_actual_kwh - data.consumo_optimizado_kwh) / data.consumo_actual_kwh) * 100)
    : 0

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header Central */}
      <div className="text-center space-y-4">
        <div className="flex justify-center">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8 text-primary" />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-foreground">¡Plan de optimización listo!</h1>
        <p className="text-muted-foreground text-lg">Hemos analizado tu consumo y encontrado oportunidades de ahorro</p>
      </div>

      {/* 4 Tarjetas KPI */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-primary text-primary-foreground border-transparent shadow-lg flex flex-col justify-center items-center py-6">
          <Wallet className="w-6 h-6 mb-2 opacity-80" />
          <p className="text-3xl font-bold">${data.ahorro_cop.toLocaleString()}</p>
          <p className="text-sm opacity-90">Ahorro proyectado/mes</p>
        </Card>
        <Card className="flex flex-col justify-center items-center py-6 border-2 border-primary/20">
          <TrendingDown className="w-6 h-6 mb-2 text-emerald-500" />
          <p className="text-3xl font-bold text-foreground">-{reduccionPorcentaje}%</p>
          <p className="text-sm text-muted-foreground">Reducción consumo</p>
        </Card>
        <Card className="flex flex-col justify-center items-center py-6 border-2 border-primary/20">
          <Zap className="w-6 h-6 mb-2 text-amber-500" />
          <p className="text-3xl font-bold text-foreground">{data.consumo_optimizado_kwh}</p>
          <p className="text-sm text-muted-foreground">kWh óptimos/mes</p>
        </Card>
        <Card className="flex flex-col justify-center items-center py-6 border-2 border-primary/20">
          <CheckCircle2 className="w-6 h-6 mb-2 text-primary" />
          <p className="text-xl font-bold text-primary text-center leading-tight">
            {isSubsidio ? "Dentro del subsidio" : "Fuera del subsidio"}
          </p>
        </Card>
      </div>

      {/* Comparativa de consumo */}
      <Card>
        <CardHeader>
          <CardTitle>Comparativa de consumo</CardTitle>
          <p className="text-sm text-muted-foreground">Tu consumo actual vs el consumo optimizado</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Consumo actual</span>
              <span className="font-medium">{data.consumo_actual_kwh} kWh</span>
            </div>
            {/* Barra Actual */}
            <div className="w-full h-6 bg-muted rounded-full overflow-hidden relative">
              <div 
                className="h-full bg-teal-600 rounded-full"
                style={{ width: `${Math.min((data.consumo_actual_kwh / Math.max(data.consumo_actual_kwh, 250)) * 100, 100)}%` }}
              ></div>
              {/* Marca Límite */}
              <div 
                className="absolute top-0 bottom-0 border-l-2 border-dashed border-red-500/50"
                style={{ left: `${(data.umbral_kwh / Math.max(data.consumo_actual_kwh, 250)) * 100}%` }}
              ></div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Consumo optimizado</span>
              <span className="font-medium text-primary">{data.consumo_optimizado_kwh} kWh</span>
            </div>
            {/* Barra Optimizada */}
            <div className="w-full h-6 bg-muted rounded-full overflow-hidden relative">
              <div 
                className="h-full bg-primary rounded-full"
                style={{ width: `${Math.min((data.consumo_optimizado_kwh / Math.max(data.consumo_actual_kwh, 250)) * 100, 100)}%` }}
              ></div>
              {/* Marca Límite */}
              <div 
                className="absolute top-0 bottom-0 border-l-2 border-dashed border-foreground/50"
                style={{ left: `${(data.umbral_kwh / Math.max(data.consumo_actual_kwh, 250)) * 100}%` }}
              ></div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground pt-4">
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-teal-600"></div> Actual</div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-primary"></div> Optimizado</div>
            <div className="flex items-center gap-2"><div className="w-4 border-t-2 border-dashed border-foreground/50"></div> Límite subsidio ({data.umbral_kwh} kWh)</div>
          </div>
        </CardContent>
      </Card>

      {/* Plan de redistribución horaria */}
      <Card>
        <CardHeader>
          <CardTitle>Plan de redistribución horaria</CardTitle>
          <p className="text-sm text-muted-foreground">Ajusta las horas de uso de cada electrodoméstico según estas recomendaciones</p>
        </CardHeader>
        <CardContent className="space-y-4">
          {data.plan_electrodomesticos.map((item, idx) => {
            const hasReduction = item.reduccion_horas > 0;
            return (
              <div key={idx} className={`p-4 rounded-xl border ${hasReduction ? 'bg-primary/5 border-primary/20' : 'bg-muted/30 border-border'} flex flex-col md:flex-row md:items-center justify-between gap-4`}>
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${hasReduction ? 'bg-primary/20' : 'bg-muted'}`}>
                    <Zap className={`w-5 h-5 ${hasReduction ? 'text-primary' : 'text-muted-foreground'}`} />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{item.nombre}</p>
                    <p className="text-xs text-muted-foreground">{Math.round(item.potencia_w)}W</p>
                    
                    {hasReduction ? (
                      <div className="flex items-center gap-2 mt-1 text-sm font-medium">
                        <span className="text-muted-foreground">{item.horas_max_dia}h/día</span>
                        <ArrowRight className="w-3 h-3 text-muted-foreground" />
                        <span className="text-primary">{item.horas_optimas}h/día</span>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Sin cambios - Mantener {item.horas_max_dia}h/día
                      </p>
                    )}
                  </div>
                </div>

                {hasReduction && (
                  <div className="flex flex-row md:flex-col items-center md:items-end justify-between">
                    <span className="text-sm font-bold text-primary">-{item.ahorro_kwh.toFixed(1)} kWh/mes</span>
                    <div className="flex items-center gap-1 mt-1 bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-xs font-semibold">
                      <ArrowDown className="w-3 h-3" /> {item.reduccion_horas}h
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </CardContent>
      </Card>

      {/* Tarjeta de Facturación Resumen */}
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="p-6 md:p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center divide-y md:divide-y-0 md:divide-x divide-border">
            <div className="pt-4 md:pt-0">
              <p className="text-sm text-muted-foreground mb-1">Factura actual estimada</p>
              <p className="text-3xl font-bold text-muted-foreground">${data.costo_actual_cop.toLocaleString()}</p>
            </div>
            <div className="pt-4 md:pt-0">
              <p className="text-sm text-muted-foreground mb-1">Factura optimizada</p>
              <p className="text-3xl font-bold text-primary">${data.costo_optimizado_cop.toLocaleString()}</p>
            </div>
            <div className="pt-4 md:pt-0">
              <p className="text-sm text-muted-foreground mb-1">Tu ahorro mensual</p>
              <p className="text-3xl font-bold text-emerald-600">${data.ahorro_cop.toLocaleString()}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Botones de Acción */}
      <div className="flex flex-wrap justify-center md:justify-between items-center gap-4 pt-4 border-t border-border">
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2" onClick={() => window.print()}>
            <Download className="w-4 h-4" /> Descargar PDF
          </Button>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" className="gap-2" onClick={() => navigate('/historial')}>
            <History className="w-4 h-4" /> Ver historial
          </Button>
          <Button className="gap-2" onClick={() => navigate('/dashboard')}>
            <Home className="w-4 h-4" /> Ir al inicio
          </Button>
        </div>
      </div>
      
      {/* Espaciado extra al final */}
      <div className="h-8"></div>
    </div>
  )
}
