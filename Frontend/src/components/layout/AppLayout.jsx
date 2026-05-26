import { Outlet, Navigate } from "react-router-dom"
import { Sidebar, MobileHeader, MobileNav } from "./Sidebar"

export function AppLayout() {
  const token = localStorage.getItem('token')
  
  if (!token) {
    return <Navigate to="/" replace />
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <MobileHeader />
      
      <main className="lg:pl-64 pb-20 lg:pb-0">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>

      <MobileNav />
    </div>
  )
}
