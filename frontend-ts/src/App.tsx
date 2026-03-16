import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { useApi } from '@/hooks/useApi'
import { useAppStore } from '@/stores/useAppStore'
import Login from '@/components/features/Login'
import Register from '@/components/features/Register'
import Dashboard from '@/components/features/Dashboard'
import LeadsList from '@/components/features/Leads/LeadsList'
import BusinessDetail from '@/components/features/BusinessDetail'
import Settings from '@/components/features/Settings'
import Marketplace from '@/components/features/Marketplace'
import Vault from '@/components/features/Vault'
import Profile from '@/components/features/Profile'
import Recharge from '@/components/features/Recharge'
import Sidebar from '@/components/features/Sidebar'
import Toast from '@/components/ui/Toast'
import FilterModal from '@/components/ui/FilterModal'
import { useToastStore } from '@/stores/useToastStore'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useApi().isAuthenticated
  const location = useLocation()

  useEffect(() => {
    if (!isAuthenticated) {
      localStorage.setItem('redirect_after_login', location.pathname)
    }
  }, [isAuthenticated, location])

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

export default function App() {
  const { isAuthenticated } = useApi()
  const { view } = useAppStore((state) => state)
  const { ui } = useAppStore((state) => state)
  const { ui: { filterModalOpen } } = useAppStore()
  const { setFilterModalOpen } = useAppStore((state) => state.actions)

  return (
    <BrowserRouter>
      <div className={`min-h-screen bg-slate-50 dark:bg-slate-900 ${ui.darkMode ? 'dark' : ''}`}>
        {!isAuthenticated && (
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Register />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        )}

        {isAuthenticated && (
          <>
            <Sidebar />
            <div className={`ml-64 min-h-screen ${ui.sidebarOpen ? '' : 'ml-0'}`}>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/leads" element={<LeadsList />} />
                <Route path="/leads/:id" element={<BusinessDetail />} />
                <Route path="/marketplace" element={<Marketplace />} />
                <Route path="/vault" element={<Vault />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/recharge" element={<Recharge />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>

            <FilterModal isOpen={ui.filterModalOpen} onClose={() => setFilterModalOpen(false)} />
            <Toast />
          </>
        )}
      </div>
    </BrowserRouter>
  )
}