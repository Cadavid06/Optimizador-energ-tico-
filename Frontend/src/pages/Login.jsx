import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Zap, Eye, EyeOff, ArrowRight, Leaf, TrendingDown, Wallet } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { Input } from "@/components/ui/Input"
import { Label } from "@/components/ui/Label"
import { api } from "@/services/api"

export function Login() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [isLogin, setIsLogin] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")

  const [formData, setFormData] = useState({
    nombre: "",
    email: "",
    password: "",
    estrato: "2",
    municipio: "monteria"
  })

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    setErrorMsg("")

    try {
      if (isLogin) {
        const response = await api.loginUsuario({ email: formData.email, password: formData.password })
        localStorage.setItem("token", response.token)
        localStorage.setItem("user", JSON.stringify(response.user))
        navigate("/dashboard")
      } else {
        await api.registerUsuario(formData)
        // Auto login after register
        const response = await api.loginUsuario({ email: formData.email, password: formData.password })
        localStorage.setItem("token", response.token)
        localStorage.setItem("user", JSON.stringify(response.user))
        navigate("/dashboard")
      }
    } catch (err) {
      setErrorMsg(err.message || "Ocurrió un error. Verifica tus datos.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        <div className="relative z-10 flex flex-col justify-between p-12 text-primary-foreground">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-primary-foreground/20">
                <Zap className="w-7 h-7" />
              </div>
              <h1 className="text-2xl font-bold">EnergíaÓptima</h1>
            </div>
            <p className="text-primary-foreground/80">Optimización energética para hogares de Córdoba</p>
          </div>

          <div className="space-y-8">
            <h2 className="text-4xl font-bold leading-tight text-balance">
              Reduce tu factura de energía hasta un 20%
            </h2>
            <p className="text-lg text-primary-foreground/80 max-w-md">
              Usando modelos de programación lineal, te ayudamos a optimizar el uso de tus electrodomésticos para maximizar tu subsidio tarifario.
            </p>

            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-primary-foreground/10 backdrop-blur">
                <TrendingDown className="w-8 h-8 mb-2 text-primary-foreground/80" />
                <p className="text-2xl font-bold">-22%</p>
                <p className="text-sm text-primary-foreground/70">Reducción promedio</p>
              </div>
              <div className="p-4 rounded-xl bg-primary-foreground/10 backdrop-blur">
                <Wallet className="w-8 h-8 mb-2 text-primary-foreground/80" />
                <p className="text-2xl font-bold">$18k</p>
                <p className="text-sm text-primary-foreground/70">Ahorro mensual</p>
              </div>
              <div className="p-4 rounded-xl bg-primary-foreground/10 backdrop-blur">
                <Leaf className="w-8 h-8 mb-2 text-primary-foreground/80" />
                <p className="text-2xl font-bold">+500</p>
                <p className="text-sm text-primary-foreground/70">Hogares activos</p>
              </div>
            </div>
          </div>

          <p className="text-sm text-primary-foreground/60">
            Desarrollado para estratos 1, 2 y 3 del departamento de Córdoba
          </p>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-2 mb-8">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary">
              <Zap className="w-6 h-6 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-bold text-foreground">EnergíaÓptima</h1>
          </div>

          <Card className="border-border shadow-lg">
            <CardHeader className="space-y-1 pb-4">
              <CardTitle className="text-2xl font-bold text-center">
                {isLogin ? "Bienvenido de vuelta" : "Crear cuenta"}
              </CardTitle>
              <CardDescription className="text-center">
                {isLogin 
                  ? "Ingresa tus credenciales para continuar" 
                  : "Regístrate para comenzar a ahorrar"
                }
              </CardDescription>
            </CardHeader>
            <CardContent>
              {errorMsg && (
                <div className="mb-4 p-3 rounded bg-destructive/10 text-destructive text-sm font-medium">
                  {errorMsg}
                </div>
              )}
              <form onSubmit={handleSubmit} className="space-y-4">
                {!isLogin && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="nombre">Nombre completo</Label>
                      <Input 
                        id="nombre" 
                        value={formData.nombre}
                        onChange={handleChange}
                        placeholder="María García" 
                        className="h-11"
                        required={!isLogin}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label htmlFor="estrato">Estrato</Label>
                        <select 
                          id="estrato"
                          value={formData.estrato}
                          onChange={handleChange}
                          className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <option value="1">Estrato 1</option>
                          <option value="2">Estrato 2</option>
                          <option value="3">Estrato 3</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="municipio">Municipio</Label>
                        <select 
                          id="municipio"
                          value={formData.municipio}
                          onChange={handleChange}
                          className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <option value="monteria">Montería</option>
                          <option value="cerete">Cereté</option>
                          <option value="lorica">Lorica</option>
                          <option value="sahagun">Sahagún</option>
                          <option value="planeta-rica">Planeta Rica</option>
                        </select>
                      </div>
                    </div>
                  </>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email">Correo electrónico</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="maria@ejemplo.com" 
                    className="h-11"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Contraseña</Label>
                  <div className="relative">
                    <Input 
                      id="password" 
                      type={showPassword ? "text" : "password"} 
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="••••••••" 
                      className="h-11 pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {isLogin && (
                  <div className="flex items-center justify-between text-sm">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" className="rounded border-input" />
                      <span className="text-muted-foreground">Recordarme</span>
                    </label>
                    <Link to="#" className="text-primary hover:underline">
                      ¿Olvidaste tu contraseña?
                    </Link>
                  </div>
                )}

                <Button 
                  type="submit" 
                  className="w-full h-11 text-base font-medium"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      {isLogin ? "Ingresando..." : "Creando cuenta..."}
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      {isLogin ? "Ingresar" : "Crear cuenta"}
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  )}
                </Button>
              </form>

              <div className="mt-6 text-center text-sm">
                <span className="text-muted-foreground">
                  {isLogin ? "¿No tienes cuenta? " : "¿Ya tienes cuenta? "}
                </span>
                <button 
                  onClick={() => setIsLogin(!isLogin)}
                  className="text-primary font-medium hover:underline cursor-pointer"
                >
                  {isLogin ? "Regístrate aquí" : "Inicia sesión"}
                </button>
              </div>
            </CardContent>
          </Card>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            Al continuar, aceptas nuestros{" "}
            <Link to="#" className="underline hover:text-foreground">Términos de servicio</Link>
            {" "}y{" "}
            <Link to="#" className="underline hover:text-foreground">Política de privacidad</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
