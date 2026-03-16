import { useCallback } from 'react'
import { useApi } from '@/hooks/useApi'
import { useAppStore } from '@/stores/useAppStore'
import { toast } from '@/components/ui/Toast'
import type { Lead, LeadCreate, LeadUpdate } from '@/types'

export const useLeadActions = () => {
  const { createLead, updateLead, deleteLead } = useApi()
  const { leads, setLeads, setSelectedLead } = useAppStore()

  const addLead = useCallback(async (leadData: LeadCreate) => {
    const result = await createLead(leadData)
    if (result.success && result.data) {
      setLeads([result.data, ...leads])
      toast.success('Lead creado exitosamente')
      return result.data
    } else {
      toast.error('Error al crear lead', result.error)
      return null
    }
  }, [createLead, leads, setLeads])

  const modifyLead = useCallback(async (id: number, leadData: LeadUpdate) => {
    const result = await updateLead(id, leadData)
    if (result.success && result.data) {
      setLeads(leads.map(lead => lead.id === id ? result.data : lead))
      if (setSelectedLead) {
        setSelectedLead(result.data)
      }
      toast.success('Lead actualizado exitosamente')
      return result.data
    } else {
      toast.error('Error al actualizar lead', result.error)
      return null
    }
  }, [updateLead, leads, setLeads, setSelectedLead])

  const removeLead = useCallback(async (id: number) => {
    const result = await deleteLead(id)
    if (result.success) {
      setLeads(leads.filter(lead => lead.id !== id))
      if (setSelectedLead) {
        setSelectedLead(null)
      }
      toast.success('Lead eliminado exitosamente')
      return true
    } else {
      toast.error('Error al eliminar lead', result.error)
      return false
    }
  }, [deleteLead, leads, setLeads, setSelectedLead])

  const updateLeadStatus = useCallback(async (id: number, status: string) => {
    return modifyLead(id, { estado_crm: status })
  }, [modifyLead])

  const purchaseLead = useCallback(async (id: number) => {
    const result = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/leads/${id}/comprar`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        'Content-Type': 'application/json',
      },
    }).then(res => res.json())

    if (result) {
      setLeads(leads.map(lead => lead.id === id ? { ...lead, ...result } : lead))
      toast.success('Lead comprado exitosamente')
      return result
    } else {
      toast.error('Error al comprar lead')
      return null
    }
  }, [leads, setLeads])

  const bulkUpdateStatus = useCallback(async (ids: number[], status: string) => {
    const results = await Promise.allSettled(
      ids.map(id => updateLeadStatus(id, status))
    )
    const successCount = results.filter(r => r.status === 'fulfilled').length
    toast.success(
      `${successCount}/${ids.length} leads actualizados`,
      `Estado cambiado a ${status}`
    )
    return successCount
  }, [updateLeadStatus])

  const bulkDelete = useCallback(async (ids: number[]) => {
    const results = await Promise.allSettled(
      ids.map(id => removeLead(id))
    )
    const successCount = results.filter(r => r.status === 'fulfilled').length
    toast.success(
      `${successCount}/${ids.length} leads eliminados`,
      'Operación completada'
    )
    return successCount
  }, [removeLead])

  return {
    addLead,
    modifyLead,
    removeLead,
    updateLeadStatus,
    purchaseLead,
    bulkUpdateStatus,
    bulkDelete,
  }
}
