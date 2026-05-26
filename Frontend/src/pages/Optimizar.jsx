import { useState, useEffect, useRef } from "react"
import { useNavigate } from "react-router-dom"
import { 
  Camera, Upload, Zap, Plus, Trash2, ChevronRight, ChevronLeft, Check, FileText,
  Tv, Fan, Refrigerator, Lightbulb, Laptop, Wifi, Smartphone, AirVent, ShowerHead, UtensilsCrossed, Shirt, Loader2, ArrowLeft, Info
} from "lucide-react"
import Swal from 'sweetalert2'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Label } from "@/components/ui/Label"
import { cn } from "@/lib/utils"
import { api } from "@/services/api"

const iconMap = {
  "tv": Tv,
  "fan": Fan,
  "refrigerator": Refrigerator,
  "lightbulb": Lightbulb,
  "laptop": Laptop,
  "wifi": Wifi,
  "smartphone": Smartphone,
  "air-vent": AirVent,
  "shower-head": ShowerHead,
  "blender": UtensilsCrossed,
  "washing-machine": Shirt,
}

const steps = [
  { id: 1, name: "Recibo", description: "Datos de tu factura" },
  { id: 2, name: "Electrodomésticos", description: "Tus aparatos" },
  { id: 3, name: "Confirmar", description: "Revisar y optimizar" },
]

export function Optimizar() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  
  const [currentStep, setCurrentStep] = useState(1)
  const [isScanning, setIsScanning] = useState(false)
  const [isOptimizing, setIsOptimizing] = useState(false)
  
  // Datos del recibo
  const [datosRecibo, setDatosRecibo] = useState({
    consumo_kwh_reportado: "",
    costo_unitario_pleno: "",
    subsidio_unitario: "",
    estrato: "2",
    periodo_facturacion: "",
    fotoSubida: false,
  })

  // Función para calcular automáticamente el subsidio según el estrato legal en Colombia
  const calcularSubsidio = (costo, estrato) => {
    if (!costo) return ""
    const c = parseFloat(costo)
    const e = parseInt(estrato)
    if (isNaN(c) || isNaN(e)) return ""
    
    if (e === 1) return (c * 0.60).toFixed(2)
    if (e === 2) return (c * 0.50).toFixed(2)
    if (e === 3) return (c * 0.15).toFixed(2)
    if (e === 4) return "0.00"
    if (e === 5 || e === 6) return (c * -0.20).toFixed(2) // Contribución del 20%
    return "0.00"
  }

  // Catálogo states
  const [categorias, setCategorias] = useState([])
  const [electrodomesticosCatalogo, setElectrodomesticosCatalogo] = useState([])
  const [selectedCategoria, setSelectedCategoria] = useState(null)
  
  // Custom Electro states
  const [isCreatingCustom, setIsCreatingCustom] = useState(false)
  const [customElectro, setCustomElectro] = useState({
    nombre: "",
    potencia_w: "",
    descripcion: "",
    categoria_id: ""
  })

  // Lista final
  const [electrodomesticos, setElectrodomesticos] = useState([])
  const [showCatalogo, setShowCatalogo] = useState(false)
  const [searchMisElectros, setSearchMisElectros] = useState("")
  const [searchCatalogo, setSearchCatalogo] = useState("")

  useEffect(() => {
    // Cargar categorías al inicio
    const loadCategorias = async () => {
      try {
        const cat = await api.getCategorias()
        setCategorias(cat)
      } catch (err) {
        console.error("Error al cargar categorías", err)
      }
    }
    loadCategorias()

    // Cargar el estrato del usuario desde el localStorage
    const userStr = localStorage.getItem('user')
    if (userStr) {
      try {
        const user = JSON.parse(userStr)
        if (user.estrato) {
          setDatosRecibo(prev => ({ ...prev, estrato: user.estrato.toString() }))
        }
      } catch (e) {
        console.error("Error leyendo usuario de localStorage", e)
      }
    }
  }, [])

  const showOcrInstructions = () => {
    Swal.fire({
      icon: 'info',
      title: '¿Cómo escanear tu recibo?',
      html: `
        <div class="text-left space-y-3 text-sm mt-2">
          <p>Para que la Inteligencia Artificial pueda leer tus datos correctamente:</p>
          <ul class="list-disc pl-5 space-y-1 text-muted-foreground">
            <li>Toma la foto de la <b>parte trasera</b> de tu recibo de Afinia.</li>
            <li>Asegúrate de que se vean claramente las tablas de <b>Datos de lectura</b> (donde sale el Consumo kWh) y <b>Costo unitario</b> (donde sale el CU).</li>
            <li>Evita sombras fuertes, arrugas o fotos borrosas.</li>
            <li>Asegúrate de enfocar bien el texto.</li>
          </ul>
        </div>
      `,
      confirmButtonText: 'Entendido',
      confirmButtonColor: '#2563eb'
    })
  }

  const handleFileSelect = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    setIsScanning(true)
    try {
      const response = await api.uploadRecibo(file)
      if (response.success) {
        const costo = response.datos.costo_unitario_pleno || ""
        const subsidioCalc = calcularSubsidio(costo, datosRecibo.estrato)
        
        setDatosRecibo({
          ...datosRecibo,
          consumo_kwh_reportado: response.datos.consumo_kwh_reportado || "",
          costo_unitario_pleno: costo,
          subsidio_unitario: subsidioCalc,
          fotoSubida: true,
        })
        if (response.simulado) {
          Swal.fire('Atención', response.mensaje, 'info')
        }
      } else {
        // Mostrar mensaje si no se encontraron los datos
        console.log("Texto extraído por OCR:", response.texto_detectado)
        Swal.fire({
          icon: 'warning',
          title: 'Datos ilegibles',
          text: 'No pudimos extraer el "Consumo (kWh)" o el "Costo Unitario". Por favor, asegúrate de tomar una foto clara de la parte trasera del recibo de energía de Afinia, enfocando bien la zona donde se observan estos dos datos.',
          confirmButtonColor: '#2563eb'
        })
      }
    } catch (err) {
      Swal.fire('Error', "Error al escanear: " + err.message, 'error')
    } finally {
      setIsScanning(false)
      // Reset input para poder subir el mismo archivo si se desea
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const loadElectrodomesticosPorCategoria = async (cat) => {
    setSelectedCategoria(cat)
    setIsCreatingCustom(false)
    try {
      const electros = await api.getElectrodomesticosPorCategoria(cat.id)
      setElectrodomesticosCatalogo(electros)
    } catch (err) {
      console.error(err)
    }
  }

  const handleAddFromCatalogo = (item) => {
    const newElectro = {
      id: Date.now().toString(),
      catalogo_id: item.id,
      nombre: item.nombre,
      potencia_w: parseFloat(item.potencia_w),
      horas_min_dia: 0,
      horas_max_dia: 8,
      potencia_personalizada: false,
      icono: item.icono || "tv", // fallback
    }
    setElectrodomesticos([...electrodomesticos, newElectro])
    setShowCatalogo(false)
    setSelectedCategoria(null)
    setSearchCatalogo("")
  }

  const handleCreateCustom = async () => {
    if (!customElectro.nombre || !customElectro.potencia_w || !customElectro.categoria_id) {
      Swal.fire('Campos incompletos', 'Debes ingresar nombre, potencia y seleccionar una categoría', 'warning')
      return
    }
    try {
      const result = await api.crearElectrodomesticoPersonalizado({
        categoria_id: customElectro.categoria_id,
        nombre: customElectro.nombre,
        potencia_w: parseFloat(customElectro.potencia_w),
        descripcion: customElectro.descripcion
      })
      
      const newElectro = {
        id: Date.now().toString(),
        catalogo_id: result.id,
        nombre: result.nombre,
        potencia_w: result.potencia_w,
        horas_min_dia: 0,
        horas_max_dia: 8,
        potencia_personalizada: true,
        icono: "zap",
      }
      setElectrodomesticos([...electrodomesticos, newElectro])
      setShowCatalogo(false)
      setSelectedCategoria(null)
      setIsCreatingCustom(false)
      setCustomElectro({ nombre: "", potencia_w: "", descripcion: "", categoria_id: "" })
    } catch (err) {
      Swal.fire('Error', "Error al crear: " + err.message, 'error')
    }
  }

  const handleRemoveElectrodomestico = (id) => {
    setElectrodomesticos(electrodomesticos.filter(e => e.id !== id))
  }

  const handleUpdateElectrodomestico = (id, field, value) => {
    setElectrodomesticos(electrodomesticos.map(e => {
      if (e.id === id) {
        const updated = { ...e, [field]: value }
        // Si se edita la potencia, marcamos que fue personalizada por el usuario
        if (field === 'potencia_w') {
          updated.potencia_personalizada = true
        }
        return updated
      }
      return e
    }))
  }

  const handleOptimizar = async () => {
    setIsOptimizing(true)
    try {
      const response = await api.submitOptimizacion(datosRecibo, electrodomesticos)
      navigate(`/resultados/${response.sesion_id}`)
    } catch (err) {
      console.error(err)
      Swal.fire('Error', "Hubo un error al optimizar: " + err.message, 'error')
    } finally {
      setIsOptimizing(false)
    }
  }

  const canProceedStep1 = datosRecibo.consumo_kwh_reportado && datosRecibo.costo_unitario_pleno
  const canProceedStep2 = electrodomesticos.length > 0

  const filteredMisElectros = electrodomesticos.filter(e => 
    e.nombre.toLowerCase().includes(searchMisElectros.toLowerCase())
  )

  const filteredCatalogo = electrodomesticosCatalogo.filter(e => 
    e.nombre.toLowerCase().includes(searchCatalogo.toLowerCase())
  )

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-foreground">
          Nueva optimización
        </h1>
        <p className="text-muted-foreground mt-1">
          Ingresa los datos de tu hogar para generar tu plan de ahorro
        </p>
      </div>

      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div 
                  className={cn(
                    "flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all",
                    currentStep > step.id 
                      ? "bg-primary border-primary text-primary-foreground"
                      : currentStep === step.id
                        ? "border-primary text-primary bg-primary/10"
                        : "border-muted text-muted-foreground"
                  )}
                >
                  {currentStep > step.id ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <span className="font-semibold">{step.id}</span>
                  )}
                </div>
                <div className="mt-2 text-center">
                  <p className={cn(
                    "text-sm font-medium",
                    currentStep >= step.id ? "text-foreground" : "text-muted-foreground"
                  )}>
                    {step.name}
                  </p>
                  <p className="text-xs text-muted-foreground hidden sm:block">
                    {step.description}
                  </p>
                </div>
              </div>
              {index < steps.length - 1 && (
                <div className={cn(
                  "flex-1 h-0.5 mx-4 mt-[-24px]",
                  currentStep > step.id ? "bg-primary" : "bg-muted"
                )} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Step 1: Datos del Recibo */}
      {currentStep === 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              Datos del recibo de energía
            </CardTitle>
            <CardDescription>
              Sube la foto de tu recibo o ingresa los datos manualmente
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Scan Option */}
            <div className="border-2 border-dashed border-border rounded-xl p-6 text-center hover:border-primary/50 transition-colors">
              <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                ref={fileInputRef} 
                onChange={handleFileSelect}
              />
              
              {isScanning ? (
                <div className="space-y-3">
                  <Loader2 className="w-12 h-12 mx-auto text-primary animate-spin" />
                  <div>
                    <p className="font-medium text-foreground">Leyendo imagen...</p>
                    <p className="text-sm text-muted-foreground">Analizando texto con OCR</p>
                  </div>
                </div>
              ) : datosRecibo.fotoSubida ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-center w-16 h-16 mx-auto rounded-full bg-primary/10">
                    <Check className="w-8 h-8 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">Recibo escaneado exitosamente</p>
                    <p className="text-sm text-muted-foreground">Revisa los datos extraídos abajo</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                    Escanear otro
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-center w-16 h-16 mx-auto rounded-full bg-muted">
                    <Camera className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">Escanear recibo con imagen</p>
                    <p className="text-sm text-muted-foreground">
                      El sistema buscará los valores automáticamente
                    </p>
                  </div>
                  <div className="flex justify-center gap-3">
                    <Button variant="outline" onClick={showOcrInstructions}>
                      <Info className="w-4 h-4 mr-2" />
                      ¿Cómo tomar la foto?
                    </Button>
                    <Button onClick={() => fileInputRef.current?.click()}>
                      <Upload className="w-4 h-4 mr-2" />
                      Subir foto
                    </Button>
                  </div>
                </div>
              )}
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">o ingresa manualmente</span>
              </div>
            </div>

            {/* Manual Form */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="consumo">Consumo del período (kWh)</Label>
                <Input 
                  id="consumo"
                  type="number"
                  placeholder="Ej: 195.5"
                  value={datosRecibo.consumo_kwh_reportado}
                  onChange={(e) => setDatosRecibo({ ...datosRecibo, consumo_kwh_reportado: e.target.value })}
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="costo">Costo unitario CU ($/kWh)</Label>
                <Input 
                  id="costo"
                  type="number"
                  placeholder="Ej: 635.50"
                  value={datosRecibo.costo_unitario_pleno}
                  onChange={(e) => {
                    const costoVal = e.target.value
                    setDatosRecibo({ 
                      ...datosRecibo, 
                      costo_unitario_pleno: costoVal,
                      subsidio_unitario: calcularSubsidio(costoVal, datosRecibo.estrato)
                    })
                  }}
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="subsidio">Subsidio unitario calculado ($/kWh)</Label>
                <Input 
                  id="subsidio"
                  type="number"
                  disabled
                  placeholder="Cálculo automático"
                  value={datosRecibo.subsidio_unitario}
                  className="h-11 bg-muted font-medium text-muted-foreground"
                />
                <p className="text-xs text-muted-foreground">Calculado según estrato y ley CREG.</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="estrato">Estrato (Registrado)</Label>
                <select 
                  id="estrato"
                  disabled
                  value={datosRecibo.estrato}
                  className="flex h-11 w-full rounded-md border border-input bg-muted px-3 py-2 text-sm text-muted-foreground focus-visible:outline-none opacity-80 cursor-not-allowed"
                >
                  <option value="1">Estrato 1 (60% Subsidio)</option>
                  <option value="2">Estrato 2 (50% Subsidio)</option>
                  <option value="3">Estrato 3 (15% Subsidio)</option>
                  <option value="4">Estrato 4 (Tarifa Plena)</option>
                  <option value="5">Estrato 5 (+20% Contribución)</option>
                  <option value="6">Estrato 6 (+20% Contribución)</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Electrodomésticos */}
      {currentStep === 2 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-primary" />
                  Tus electrodomésticos
                </CardTitle>
                <CardDescription>
                  Agrega los aparatos que usas en tu hogar
                </CardDescription>
              </div>
              <Button onClick={() => setShowCatalogo(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Agregar
              </Button>
            </div>
            
            {electrodomesticos.length > 0 && (
              <div className="pt-2 pb-4">
                <Input 
                  placeholder="Buscar en tus electrodomésticos..." 
                  value={searchMisElectros}
                  onChange={(e) => setSearchMisElectros(e.target.value)}
                  className="bg-muted/50"
                />
              </div>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            {electrodomesticos.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-border rounded-xl">
                <div className="flex items-center justify-center w-16 h-16 mx-auto rounded-full bg-muted mb-4">
                  <Zap className="w-8 h-8 text-muted-foreground" />
                </div>
                <p className="font-medium text-foreground">No hay electrodomésticos</p>
                <p className="text-sm text-muted-foreground mt-1 mb-4">
                  Agrega los aparatos que usas en tu hogar
                </p>
                <Button onClick={() => setShowCatalogo(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Agregar electrodoméstico
                </Button>
              </div>
            ) : filteredMisElectros.length === 0 && searchMisElectros !== "" ? (
              <p className="text-center text-muted-foreground py-8">No se encontraron resultados para "{searchMisElectros}".</p>
            ) : (
              <div className="space-y-3">
                {filteredMisElectros.map((electro) => {
                  const Icon = iconMap[electro.icono] || Zap
                  return (
                    <div 
                      key={electro.id}
                      className="p-4 rounded-xl border border-border bg-card hover:bg-muted/30 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
                            <Icon className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{electro.nombre}</p>
                            <p className="text-sm text-muted-foreground">
                              Potencia: {Math.round(electro.potencia_w)}W
                            </p>
                          </div>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          className="text-muted-foreground hover:text-destructive"
                          onClick={() => handleRemoveElectrodomestico(electro.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                      
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        <div className="space-y-1.5">
                          <Label className="text-xs">Potencia (W)</Label>
                          <Input 
                            type="number"
                            value={Math.round(electro.potencia_w)}
                            onChange={(e) => handleUpdateElectrodomestico(
                              electro.id, 
                              "potencia_w", 
                              parseFloat(e.target.value)
                            )}
                            className="h-9"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs">Horas mín/día</Label>
                          <Input 
                            type="number"
                            min="0"
                            max="24"
                            step="0.5"
                            value={electro.horas_min_dia}
                            onChange={(e) => handleUpdateElectrodomestico(
                              electro.id, 
                              "horas_min_dia", 
                              parseFloat(e.target.value)
                            )}
                            className="h-9"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs">Horas máx/día</Label>
                          <Input 
                            type="number"
                            min="0"
                            max="24"
                            step="0.5"
                            value={electro.horas_max_dia}
                            onChange={(e) => handleUpdateElectrodomestico(
                              electro.id, 
                              "horas_max_dia", 
                              parseFloat(e.target.value)
                            )}
                            className="h-9"
                          />
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {/* Catalogo Modal */}
            {showCatalogo && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                <Card className="w-full max-w-lg max-h-[80vh] flex flex-col">
                  <CardHeader className="border-b">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {(selectedCategoria || isCreatingCustom) && (
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => {
                              if (isCreatingCustom) setIsCreatingCustom(false)
                              else setSelectedCategoria(null)
                            }}
                          >
                            <ArrowLeft className="w-4 h-4" />
                          </Button>
                        )}
                        <CardTitle>
                          {isCreatingCustom 
                            ? "Nuevo Electrodoméstico" 
                            : selectedCategoria 
                              ? `Catálogo: ${selectedCategoria.nombre}` 
                              : "Categorías"}
                        </CardTitle>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => {
                        setShowCatalogo(false)
                        setSelectedCategoria(null)
                        setIsCreatingCustom(false)
                      }}>
                        <span className="text-2xl">&times;</span>
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0 overflow-y-auto flex-1">
                    {!selectedCategoria && !isCreatingCustom ? (
                      // Lista de Categorías
                      <div className="divide-y divide-border">
                        <div className="p-4 bg-muted/30">
                          <Button variant="outline" className="w-full border-dashed" onClick={() => setIsCreatingCustom(true)}>
                            <Plus className="w-4 h-4 mr-2" /> Crear electrodoméstico personalizado
                          </Button>
                        </div>
                        {categorias.map((cat) => (
                          <button
                            key={cat.id}
                            onClick={() => loadElectrodomesticosPorCategoria(cat)}
                            className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors text-left"
                          >
                            <div>
                              <p className="font-medium text-foreground">{cat.nombre}</p>
                              <p className="text-sm text-muted-foreground">{cat.descripcion}</p>
                            </div>
                            <ChevronRight className="w-5 h-5 text-muted-foreground" />
                          </button>
                        ))}
                      </div>
                    ) : isCreatingCustom ? (
                      // Formulario Crear Personalizado
                      <div className="p-4 space-y-4">
                        <div className="space-y-2">
                          <Label>Categoría</Label>
                          <select 
                            value={customElectro.categoria_id}
                            onChange={e => setCustomElectro({...customElectro, categoria_id: e.target.value})}
                            className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <option value="">Selecciona una categoría</option>
                            {categorias.map(cat => (
                              <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-2">
                          <Label>Nombre del aparato</Label>
                          <Input 
                            value={customElectro.nombre} 
                            onChange={e => setCustomElectro({...customElectro, nombre: e.target.value})}
                            placeholder="Ej: Batidora especial"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Potencia estimada (W)</Label>
                          <Input 
                            type="number"
                            value={customElectro.potencia_w} 
                            onChange={e => setCustomElectro({...customElectro, potencia_w: e.target.value})}
                            placeholder="Ej: 500"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Descripción (Opcional)</Label>
                          <Input 
                            value={customElectro.descripcion} 
                            onChange={e => setCustomElectro({...customElectro, descripcion: e.target.value})}
                            placeholder="Ej: Batidora de mano"
                          />
                        </div>
                        <Button className="w-full mt-4" onClick={handleCreateCustom}>Guardar y Agregar</Button>
                      </div>
                    ) : (
                      // Lista de Electrodomésticos de la categoría
                      <div className="divide-y divide-border">
                        <div className="p-4 bg-muted/30 flex flex-col gap-3">
                          <Input 
                            placeholder="Buscar aparato..." 
                            value={searchCatalogo}
                            onChange={(e) => setSearchCatalogo(e.target.value)}
                            className="bg-background"
                          />
                          <Button variant="outline" className="w-full border-dashed" onClick={() => {
                            setCustomElectro({...customElectro, categoria_id: selectedCategoria.id})
                            setIsCreatingCustom(true)
                          }}>
                            <Plus className="w-4 h-4 mr-2" /> ¿No está en la lista? Crear personalizado
                          </Button>
                        </div>
                        {filteredCatalogo.length === 0 ? (
                          <p className="p-4 text-center text-muted-foreground">No se encontraron aparatos.</p>
                        ) : (
                          filteredCatalogo.map((item) => (
                            <button
                              key={item.id}
                              onClick={() => handleAddFromCatalogo(item)}
                              className="w-full flex items-center gap-4 p-4 hover:bg-muted/50 transition-colors text-left cursor-pointer"
                            >
                              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
                                <Zap className="w-5 h-5 text-primary" />
                              </div>
                              <div className="flex-1">
                                <p className="font-medium text-foreground">{item.nombre}</p>
                                <p className="text-sm text-muted-foreground">
                                  Potencia típica: {Math.round(item.potencia_w)}W
                                </p>
                              </div>
                              <ChevronRight className="w-5 h-5 text-muted-foreground" />
                            </button>
                          ))
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Step 3: Confirmación */}
      {currentStep === 3 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Check className="w-5 h-5 text-primary" />
              Confirmar y optimizar
            </CardTitle>
            <CardDescription>
              Revisa los datos antes de generar tu plan de ahorro
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Resumen Recibo */}
            <div className="p-4 rounded-xl bg-muted/50 border border-border">
              <h4 className="font-medium text-foreground mb-3 flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" />
                Datos del recibo
              </h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Consumo reportado</p>
                  <p className="font-medium">{datosRecibo.consumo_kwh_reportado} kWh</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Costo unitario pleno</p>
                  <p className="font-medium">${datosRecibo.costo_unitario_pleno}/kWh</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Subsidio</p>
                  <p className="font-medium">${datosRecibo.subsidio_unitario}/kWh</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Estrato</p>
                  <p className="font-medium">Estrato {datosRecibo.estrato}</p>
                </div>
              </div>
            </div>

            {/* Resumen Electrodomésticos */}
            <div className="p-4 rounded-xl bg-muted/50 border border-border">
              <h4 className="font-medium text-foreground mb-3 flex items-center gap-2">
                <Zap className="w-4 h-4 text-primary" />
                Electrodomésticos ({electrodomesticos.length})
              </h4>
              <div className="space-y-2">
                {electrodomesticos.map((electro) => {
                  const Icon = iconMap[electro.icono] || Zap
                  return (
                    <div key={electro.id} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4 text-muted-foreground" />
                        <span>{electro.nombre}</span>
                      </div>
                      <span className="text-muted-foreground">
                        {electro.horas_min_dia}-{electro.horas_max_dia}h/día
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Consumo estimado */}
            <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Consumo mensual estimado</p>
                  <p className="text-2xl font-bold text-foreground">
                    {(electrodomesticos.reduce((acc, e) => 
                      acc + ((e.potencia_w / 1000) * ((e.horas_min_dia + e.horas_max_dia) / 2) * 30), 0
                    )).toFixed(1)} kWh
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Límite subsidio (Estrato 2)</p>
                  <p className="text-2xl font-bold text-primary">173 kWh</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Navigation Buttons */}
      <div className="flex justify-between mt-6">
        <Button 
          variant="outline" 
          onClick={() => setCurrentStep(currentStep - 1)}
          disabled={currentStep === 1}
        >
          <ChevronLeft className="w-4 h-4 mr-2" />
          Anterior
        </Button>
        
        {currentStep < 3 ? (
          <Button 
            onClick={() => setCurrentStep(currentStep + 1)}
            disabled={
              (currentStep === 1 && !canProceedStep1) ||
              (currentStep === 2 && !canProceedStep2)
            }
          >
            Siguiente
            <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        ) : (
          <Button 
            onClick={handleOptimizar}
            disabled={isOptimizing}
            className="min-w-[140px]"
          >
            {isOptimizing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Optimizando...
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 mr-2" />
                Optimizar
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  )
}
