import { useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { BarChart3, Users, DollarSign, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react'
import { useAppStore } from '@/stores/useAppStore'
import { useApi } from '@/hooks/useApi'
import type { DashboardStats } from '@/types/lead'
import EmptyState from '@/components/ui/EmptyState'

export default function Dashboard() {
  const navigate = useNavigate()
  const { fetchDashboardStats } = useApi()
  const { dashboardStats, setDashboardStats, user } = useAppStore((state) => state)
  const { actions } = useAppStore((state) => state)

  useEffect(() => {
    const loadStats = async () => {
      const result = await fetchDashboardStats()
      if (result.success) {
        setDashboardStats(result.data)
      }
    }
    loadStats()
  }, [])

  const statsCards = useMemo(() => [
    {
      title: 'Total Leads',
      value: dashboardStats?.total_leads || 0,
      icon: <BarChart3 size={24} />,
      color: 'bg-sky-100 dark:bg-sky-900 text-sky-600 dark:text-sky-300',
      onClick: () => navigate('/leads')
    },
    {
      title: 'Contactados',
      value: dashboardStats?.contactados || 0,
      icon: <Users size={24} />,
      color: 'bg-emerald-100 dark:bg-emerald-900 text-emerald-600 dark:text-emerald-300',
      onClick: () => {
        actions.setFilters({ estado_crm: 'Contactado' })
        navigate('/leads')
      }
    },
    {
      title: 'Ganados',
      value: dashboardStats?.ganados || 0,
      icon: <DollarSign size={24} />,
      color: 'bg-amber-100 dark:bg-amber-900 text-amber-600 dark:text-amber-300',
      onClick: () => {
        actions.setFilters({ estado_crm: 'Ganado' })
        navigate('/leads')
      }
    },
    {
      title: 'Calientes',
      value: dashboardStats?.calientes || 0,
      icon: <TrendingUp size={24} />,
      color: 'bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-300',
      onClick: () => {
        actions.setFilters({ min_score: 70 })
        navigate('/leads')
      }
    },
    {
      title: 'Tibios',
      value: dashboardStats?.tibios || 0,
      icon: <AlertTriangle size={24} />,
      color: 'bg-yellow-100 dark:bg-yellow-900 text-yellow-600 dark:text-yellow-300',
      onClick: () => {
        actions.setFilters({ min_score: 40 })
        navigate('/leads')
      }
    },
    {
      title: 'Fríos',
      value: dashboardStats?.frios || 0,
      icon: <CheckCircle size={24} />,
      color: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300',
      onClick: () => {
        actions.setFilters({ max_score: 39 })
        navigate('/leads')
      }
    },
  ], [dashboardStats, actions, navigate])

  if (!dashboardStats) {
    return (
      <div className="p-8">
        <Skeleton variant="default" className="h-64 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <Skeleton key={i} variant="default" className="h-32 w-full" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Panel de Control
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          Bienvenido, {user?.nombre_usuario} 👋
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statsCards.map((stat, index) => (
          <button
            key={index}
            onClick={stat.onClick}
            className={`
              ${stat.color} 
              p-6 rounded-xl shadow-sm hover:shadow-md
              transition-all duration-200
              cursor-pointer
              text-left
              hover:scale-105
            `}
          >
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  {stat.title}
                </p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">
                  {stat.value.toLocaleString()}
                </p>
              </div>
              <div className="text-current opacity-70">
                {stat.icon}
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="mt-8 p-6 bg-white dark:bg-slate-800 rounded-xl shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
          Resumen de Negocio
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Leads totales en sistema
            </p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">
              {dashboardStats.total_leads.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Tasa de conversión
            </p>
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {dashboardStats.total_leads > 0 
                ? ((dashboardStats.ganados / dashboardStats.total_leads) * 100).toFixed(1) 
                : '0'}%
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}