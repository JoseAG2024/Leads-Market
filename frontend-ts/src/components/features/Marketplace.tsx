import { useEffect, useState } from 'react'
import { ShoppingCart, Zap, Search, Star, CreditCard, Loader2 } from 'lucide-react'
import { useAppStore } from '@/stores/useAppStore'
import type { Plugin } from '@/types'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import Skeleton from '@/components/ui/Skeleton'
import EmptyState from '@/components/ui/EmptyState'

export default function Marketplace() {
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [purchasing, setPurchasing] = useState<number | null>(null)
  const [plugins, setPlugins] = useState<Plugin[]>([])

  const loadPlugins = async () => {
    setLoading(true)
    setTimeout(() => {
      setPlugins([
        {
          id: 1,
          nombre: 'Data Enrichment Pro',
          activo: false,
          tipo_cobro: 'renta_mensual',
          precio_creditos: 50,
          descripcion: 'Enriquece tus leads con datos adicionales de redes sociales, LinkedIn y más.',
          caracteristicas: ['Datos de LinkedIn', 'Email verification', 'Company insights', 'Real-time updates'],
        },
        {
          id: 2,
          nombre: 'Email Campaigner',
          activo: false,
          tipo_cobro: 'compra_unica',
          precio_creditos: 100,
          descripcion: 'Envía campañas de email masivas con plantillas personalizadas.',
          caracteristicas: ['Email templates', 'Bulk sending', 'A/B testing', 'Analytics'],
        },
        {
          id: 3,
          nombre: 'AI Lead Scoring',
          activo: false,
          tipo_cobro: 'renta_mensual',
          precio_creditos: 75,
          descripcion: 'Algoritmo de IA que predice qué leads tienen mayor probabilidad de conversión.',
          caracteristicas: ['Predictive scoring', 'Behavior analysis', 'Custom models', 'API access'],
        },
        {
          id: 4,
          nombre: 'WhatsApp Integration',
          activo: true,
          tipo_cobro: 'renta_mensual',
          precio_creditos: 120,
          tiene_licencia: true,
          licencia_expira: '2026-03-21',
          descripcion: 'Conecta tu WhatsApp Business para enviar mensajes y recibir notificaciones.',
          caracteristicas: ['WhatsApp Business API', 'Message templates', 'Chat automation', 'Message history'],
        },
        {
          id: 5,
          nombre: 'Lead Export',
          activo: false,
          tipo_cobro: 'compra_unica',
          precio_creditos: 30,
          descripcion: 'Exporta tus leads a múltiples formatos incluyendo PDF, Excel y CSV.',
          caracteristicas: ['Multiple formats', 'Custom templates', 'Scheduled exports', 'Export history'],
        },
      ])
      setLoading(false)
    }, 800)
  }

  useEffect(() => {
    loadPlugins()
  }, [])

  const handlePurchase = async (pluginId: number) => {
    setPurchasing(pluginId)
    await new Promise(resolve => setTimeout(resolve, 1500))
    setPurchasing(null)
  }

  const filteredPlugins = plugins.filter(plugin =>
    plugin.nombre.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">
          Marketplace
        </h1>
        <Input
          placeholder="Buscar plugins..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          icon={<Search size={18} />}
          className="mb-6"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <Skeleton key={i} variant="default" className="h-80" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Marketplace
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          Descubre plugins para ampliar las funcionalidades de tu CRM
        </p>
      </div>

      <div className="mb-6">
        <Input
          placeholder="Buscar plugins..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          icon={<Search size={18} />}
        />
      </div>

      {filteredPlugins.length === 0 ? (
        <EmptyState
          icon={<ShoppingCart size={64} />}
          title="No se encontraron plugins"
          description="Intenta con otra búsqueda"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPlugins.map((plugin) => (
            <div
              key={plugin.id}
              className="bg-white dark:bg-slate-800 rounded-xl shadow-sm hover:shadow-md transition-all p-6 border border-slate-200 dark:border-slate-700"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-sky-100 dark:bg-sky-900/30 rounded-lg flex items-center justify-center">
                  <Zap className="text-sky-600 dark:text-sky-400" size={24} />
                </div>
                {plugin.activo && (
                  <span className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300 px-2 py-1 rounded text-xs font-medium">
                    Activo
                  </span>
                )}
              </div>

              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                {plugin.nombre}
              </h3>

              <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                {plugin.descripcion}
              </p>

              {(plugin as any).caracteristicas && (
                <div className="space-y-2 mb-4">
                  {(plugin as any).caracteristicas.map((car: string, index: number) => (
                    <div key={index} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                      <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                      <span>{car}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-slate-600 dark:text-slate-400">
                    {plugin.tipo_cobro === 'renta_mensual' ? 'Renta mensual' : 'Compra única'}
                  </span>
                  <span className="text-lg font-bold text-slate-900 dark:text-white">
                    {plugin.precio_creditos} créditos
                  </span>
                </div>

                {plugin.activo && plugin.tiene_licencia ? (
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Licencia expira: {new Date(plugin.licencia_expira!).toLocaleDateString('es-MX')}
                  </div>
                ) : (
                  <Button
                    variant="primary"
                    className="w-full"
                    onClick={() => handlePurchase(plugin.id)}
                    disabled={purchasing === plugin.id}
                    loading={purchasing === plugin.id}
                  >
                    {purchasing === plugin.id ? (
                      <>
                        <Loader2 size={16} className="mr-2 animate-spin" />
                        Procesando...
                      </>
                    ) : (
                      <>
                        <CreditCard size={16} className="mr-2" />
                        Comprar
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
