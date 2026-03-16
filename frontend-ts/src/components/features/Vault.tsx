import { useEffect, useState } from 'react'
import { Shield, CreditCard, Clock, CheckCircle, AlertCircle, Loader2, Download } from 'lucide-react'
import { useAppStore } from '@/stores/useAppStore'
import { useApi } from '@/hooks/useApi'
import type { Transaction } from '@/types'
import Button from '@/components/ui/Button'
import Skeleton from '@/components/ui/Skeleton'
import EmptyState from '@/components/ui/EmptyState'

export default function Vault() {
  const [loading, setLoading] = useState(false)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const { fetchTransactions } = useApi()
  const { user } = useAppStore((state) => state)

  const loadTransactions = async () => {
    setLoading(true)
    const result = await fetchTransactions()
    if (result.success && result.data) {
      setTransactions(result.data.items || result.data)
    }
    setLoading(false)
  }

  useEffect(() => {
    loadTransactions()
  }, [])

  const getTransactionIcon = (tipo: string) => {
    switch (tipo) {
      case 'recarga':
        return <CheckCircle className="text-emerald-600 dark:text-emerald-400" size={20} />
      case 'compra_plugin':
        return <Shield className="text-sky-600 dark:text-sky-400" size={20} />
      case 'compra_lead':
        return <CreditCard className="text-amber-600 dark:text-amber-400" size={20} />
      default:
        return <AlertCircle className="text-slate-600 dark:text-slate-400" size={20} />
    }
  }

  const getTransactionTypeLabel = (tipo: string) => {
    const labels: Record<string, string> = {
      recarga: 'Recarga de créditos',
      compra_plugin: 'Compra de plugin',
      compra_lead: 'Compra de lead',
      renta_plugin: 'Renta de plugin',
    }
    return labels[tipo] || tipo
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('es-MX', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Bóveda de Transacciones
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          Historial completo de tus transacciones
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-sky-100 dark:bg-sky-900/30 rounded-lg flex items-center justify-center">
              <CreditCard className="text-sky-600 dark:text-sky-400" size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Saldo disponible
              </p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {user?.creditos_disponibles?.toLocaleString() || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center">
              <CheckCircle className="text-emerald-600 dark:text-emerald-400" size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Total recargado
              </p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {user?.total_recargado?.toLocaleString() || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-lg flex items-center justify-center">
              <Clock className="text-amber-600 dark:text-amber-400" size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Total gastado
              </p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {user?.total_gastado?.toLocaleString() || 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm">
        <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Historial de Transacciones
          </h2>
          <Button variant="secondary" size="sm">
            <Download size={16} className="mr-2" />
            Exportar
          </Button>
        </div>

        {loading ? (
          <div className="p-6">
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map(i => (
                <Skeleton key={i} variant="default" className="h-16 w-full" />
              ))}
            </div>
          </div>
        ) : transactions.length === 0 ? (
          <EmptyState
            icon={<Shield size={64} />}
            title="No hay transacciones"
            description="Tu historial de transacciones aparecerá aquí"
          />
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-700">
            {transactions.map((transaction) => (
              <div
                key={transaction.id}
                className="flex items-center gap-4 p-6 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors"
              >
                <div className="flex-shrink-0">
                  {getTransactionIcon(transaction.tipo)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-900 dark:text-white truncate">
                    {getTransactionTypeLabel(transaction.tipo)}
                  </p>
                  {transaction.detalle && (
                    <p className="text-sm text-slate-600 dark:text-slate-400 truncate">
                      {transaction.detalle}
                    </p>
                  )}
                  <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
                    {formatDate(transaction.fecha)}
                  </p>
                </div>
                <div className="flex-shrink-0 text-right">
                  <p
                    className={`text-lg font-semibold ${
                      transaction.monto > 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {transaction.monto > 0 ? '+' : ''}{transaction.monto.toLocaleString()}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-500">
                    créditos
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
