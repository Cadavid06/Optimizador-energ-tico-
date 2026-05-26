import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import { AppLayout } from "./components/layout/AppLayout"
import { Login } from "./pages/Login"
import { Dashboard } from "./pages/Dashboard"
import { Optimizar } from "./pages/Optimizar"
import { Historial } from "./pages/Historial"
import { Configuracion } from "./pages/Configuracion"
import { Resultados } from "./pages/Resultados"

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/optimizar" element={<Optimizar />} />
          <Route path="/historial" element={<Historial />} />
          <Route path="/resultados/:id" element={<Resultados />} />
          <Route path="/configuracion" element={<Configuracion />} />
        </Route>
      </Routes>
    </Router>
  )
}

export default App
