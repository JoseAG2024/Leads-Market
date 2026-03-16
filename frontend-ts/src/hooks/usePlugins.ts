import { useCallback } from 'react'
import { useApi } from '@/hooks/useApi'
import { toast } from '@/components/ui/Toast'
import type { Plugin } from '@/types'

export const usePlugins = () => {
  const { fetchPlugins, purchasePlugin } = useApi()

  const loadPlugins = useCallback(async () => {
    const result = await fetchPlugins()
    if (result.success && result.data) {
      return result.data
    }
    return []
  }, [fetchPlugins])

  const buyPlugin = useCallback(async (pluginId: number) => {
    const result = await purchasePlugin(pluginId)
    if (result.success) {
      toast.success('Plugin adquirido exitosamente')
      return true
    } else {
      toast.error('Error al adquirir plugin', result.error)
      return false
    }
  }, [purchasePlugin])

  const getActivePlugins = useCallback(async () => {
    const plugins = await loadPlugins()
    return plugins.filter(p => p.activo)
  }, [loadPlugins])

  const getPluginById = useCallback(async (id: number) => {
    const plugins = await loadPlugins()
    return plugins.find(p => p.id === id)
  }, [loadPlugins])

  const getPluginsByType = useCallback(async (tipo: 'compra_unica' | 'renta_mensual') => {
    const plugins = await loadPlugins()
    return plugins.filter(p => p.tipo_cobro === tipo)
  }, [loadPlugins])

  return {
    loadPlugins,
    buyPlugin,
    getActivePlugins,
    getPluginById,
    getPluginsByType,
  }
}
