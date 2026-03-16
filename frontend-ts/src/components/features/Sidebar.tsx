import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  Home,
  Users,
  ShoppingCart,
  Shield,
  Settings,
  User,
  CreditCard,
  Menu,
  X,
  Bell,
  Zap,
} from 'lucide-react'
import { useAppStore } from '@/stores/useAppStore'

interface NavItem {
  id: string
  label: string
  icon: React.ReactNode
  path: string
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Panel de Control', icon: <Home size={20} />, path: '/' },
  { id: 'leads', label: 'Leads', icon: <Users size={20} />, path: '/leads' },
  { id: 'marketplace', label: 'Marketplace', icon: <ShoppingCart size={20} />, path: '/marketplace' },
  { id: 'vault', label: 'Bóveda', icon: <Shield size={20} />, path: '/vault' },
  { id: 'settings', label: 'Configuración', icon: <Settings size={20} />, path: '/settings' },
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAppStore((state) => state)

  const isActive = (path: string) => location.pathname === path

  const handleNavClick = (path: string) => {
    navigate(path)
    setMobileOpen(false)
  }

  return (
    <>
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white dark:bg-slate-800 rounded-lg shadow-md"
      >
        {mobileOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      <aside
        className={`
          fixed lg:sticky top-0 left-0 z-40 h-screen
          bg-white dark:bg-slate-900
          border-r border-slate-200 dark:border-slate-700
          transition-all duration-300
          ${collapsed ? 'w-16' : 'w-64'}
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700">
            {!collapsed && (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-sky-600 rounded-lg flex items-center justify-center">
                  <Zap className="text-white" size={18} />
                </div>
                <span className="font-bold text-lg text-slate-900 dark:text-white">
                  CRM Leads
                </span>
              </div>
            )}
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="hidden lg:flex p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
            >
              <X size={18} className={`transform transition-transform ${collapsed ? 'rotate-180' : ''}`} />
            </button>
          </div>

          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.path)}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all
                  ${isActive(item.path)
                    ? 'bg-sky-100 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }
                `}
              >
                <div className="flex-shrink-0">
                  {item.icon}
                </div>
                {!collapsed && (
                  <span className="font-medium">{item.label}</span>
                )}
              </button>
            ))}
          </nav>

          <div className="p-4 border-t border-slate-200 dark:border-slate-700">
            <button
              onClick={() => handleNavClick('/profile')}
              className={`
                w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all
                ${isActive('/profile')
                  ? 'bg-sky-100 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }
              `}
            >
              <div className="flex-shrink-0">
                <User size={20} />
              </div>
              {!collapsed && (
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">
                    {user?.nombre_usuario || 'Usuario'}
                  </p>
                </div>
              )}
            </button>

            {!collapsed && (
              <button
                onClick={() => handleNavClick('/recharge')}
                className="w-full mt-2 flex items-center gap-2 px-4 py-2 bg-sky-600 dark:bg-sky-500 hover:bg-sky-700 dark:hover:bg-sky-400 text-white rounded-lg transition-colors"
              >
                <CreditCard size={18} />
                <span className="font-medium text-sm">
                  {user?.creditos_disponibles?.toLocaleString() || 0}
                </span>
              </button>
            )}
          </div>
        </div>
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
    </>
  )
}
