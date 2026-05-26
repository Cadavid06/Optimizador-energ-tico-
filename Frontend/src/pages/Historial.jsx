import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { Zap, ChevronRight, Trash2 } from "lucide-react"
import { api } from "@/services/api"

export function Historial() {
  const [historial, setHistorial] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const navigate = useNavigate()

  const fetchData = async () => {
    try {
      const data = await api.getHistorial()
      setHistorial(data)
    } catch (err) {
      console.error("Error cargando historial", err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "¿Estás seguro?",
      text: "Esta optimización se eliminará permanentemente de tu historial.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar"
    })

    if (result.isConfirmed) {
      try {
        await api.deleteOptimizacionById(id)
        Swal.fire({
          title: "¡Eliminado!",
          text: "El plan de optimización ha sido borrado.",
          icon: "success",
          timer: 1500,
          showConfirmButton: false
        })
        fetchData() // Recargar historial
      } catch (error) {
        Swal.fire("Error", "No se pudo eliminar la optimización.", "error")
        console.error(error)
      }
    }
  }

  return (
    <div className="p-6 lg:p-8 space-y-8">
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Historial</h1>
        <p className="text-muted-foreground mt-1">
          Aquí aparecen tus planes de optimización.
        </p>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Optimizaciones Recientes</CardTitle>
          <CardDescription>Visualiza el detalle de tus sesiones previas.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Cargando...</div>
          ) : historial.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-center border-2 border-dashed border-border rounded-xl">
              <Zap className="w-8 h-8 text-muted-foreground mb-4 opacity-50" />
              <p className="text-foreground font-medium">Aún no hay datos</p>
              <p className="text-sm text-muted-foreground mt-1">Genera una nueva optimización para verla aquí.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {historial.map((item) => (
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
                          day: "numeric",
                          month: "long", 
                          year: "numeric" 
                        })}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {item.consumo_actual_kwh} → {item.consumo_optimizado_kwh} kWh
                      </p>
                    </div>
                  </div>
                  <div className="text-right flex flex-col items-end gap-2">
                    <div>
                      <p className="font-bold text-primary">
                        +${item.ahorro_cop.toLocaleString()}
                      </p>
                      <p className="text-xs text-muted-foreground">ahorro (estimado)</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleDelete(item.id)} className="h-8 w-8 p-0 text-red-500 hover:text-red-600 hover:bg-red-50 border-red-200">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => navigate(`/resultados/${item.id}`)} className="h-8 text-xs">
                        Ver plan <ChevronRight className="w-3 h-3 ml-1" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
