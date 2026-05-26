import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Label } from "@/components/ui/Label"
import { api } from "@/services/api"
import { useNavigate } from "react-router-dom"
import Swal from 'sweetalert2'

export function Configuracion() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    nombre: "",
    email: "",
    estrato: "2",
    municipio: "",
    password: ""
  })

  useEffect(() => {
    const userStr = localStorage.getItem('user')
    if (userStr) {
      try {
        const user = JSON.parse(userStr)
        setFormData({
          nombre: user.nombre || "",
          email: user.email || "",
          estrato: user.estrato?.toString() || "2",
          municipio: user.municipio || "",
          password: ""
        })
      } catch (e) {}
    }
  }, [])

  const handleUpdate = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      // Solo enviamos el password si el usuario escribió algo
      const payload = { ...formData }
      if (!payload.password) delete payload.password

      const response = await api.updateUsuario(payload)
      // Actualizar localStorage con los nuevos datos
      localStorage.setItem('user', JSON.stringify(response.user))
      
      Swal.fire({
        icon: 'success',
        title: 'Perfil actualizado',
        text: 'Tus datos se guardaron correctamente',
        confirmButtonColor: '#10b981'
      })
      // Limpiar el campo de password
      setFormData(prev => ({ ...prev, password: "" }))
      
      // Emitimos un evento global para que el Sidebar se actualice si es necesario
      window.dispatchEvent(new Event('storage'))
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: err.message || 'No se pudo actualizar el perfil',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: "Eliminarás tu cuenta y todo tu historial de optimizaciones permanentemente.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Sí, eliminar mi cuenta',
      cancelButtonText: 'Cancelar'
    })

    if (result.isConfirmed) {
      setLoading(true)
      try {
        await api.deleteUsuario()
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        Swal.fire(
          'Eliminada',
          'Tu cuenta ha sido eliminada del sistema.',
          'success'
        ).then(() => {
          navigate('/login')
        })
      } catch (err) {
        Swal.fire('Error', err.message || 'No se pudo eliminar la cuenta', 'error')
        setLoading(false)
      }
    }
  }

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto space-y-8">
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Configuración</h1>
        <p className="text-muted-foreground mt-1">
          Ajustes de cuenta y preferencias.
        </p>
      </div>
      
      <Card>
        <form onSubmit={handleUpdate}>
          <CardHeader>
            <CardTitle>Perfil de Usuario</CardTitle>
            <CardDescription>Actualiza tus datos personales y estrato para mantener precisos los cálculos de subsidios.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="nombre">Nombre completo</Label>
                <Input 
                  id="nombre" 
                  value={formData.nombre}
                  onChange={e => setFormData({...formData, nombre: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Correo electrónico</Label>
                <Input 
                  id="email" 
                  type="email"
                  value={formData.email}
                  onChange={e => setFormData({...formData, email: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="municipio">Municipio</Label>
                <Input 
                  id="municipio" 
                  value={formData.municipio}
                  onChange={e => setFormData({...formData, municipio: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="estrato">Estrato</Label>
                <select 
                  id="estrato"
                  value={formData.estrato}
                  onChange={e => setFormData({...formData, estrato: e.target.value})}
                  className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="1">Estrato 1</option>
                  <option value="2">Estrato 2</option>
                  <option value="3">Estrato 3</option>
                  <option value="4">Estrato 4</option>
                  <option value="5">Estrato 5</option>
                  <option value="6">Estrato 6</option>
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-border mt-6">
              <h3 className="text-lg font-medium mb-4">Seguridad</h3>
              <div className="space-y-2 max-w-md">
                <Label htmlFor="password">Nueva contraseña (opcional)</Label>
                <Input 
                  id="password" 
                  type="password"
                  placeholder="Déjalo en blanco para no cambiarla"
                  value={formData.password}
                  onChange={e => setFormData({...formData, password: e.target.value})}
                />
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between border-t border-border pt-6">
            <Button 
              type="button" 
              variant="destructive" 
              onClick={handleDelete}
              disabled={loading}
            >
              Eliminar mi cuenta
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Guardando...' : 'Guardar Cambios'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
