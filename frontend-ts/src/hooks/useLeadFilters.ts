import { useCallback } from 'react'
import { useAppStore } from '@/stores/useAppStore'
import type { LeadFilters } from '@/types'

export const useLeadFilters = () => {
  const { filters, setFilters, resetFilters } = useAppStore()

  const updateFilter = useCallback((key: keyof LeadFilters, value: any) => {
    setFilters({ [key]: value })
  }, [setFilters])

  const updateMultipleFilters = useCallback((updates: Partial<LeadFilters>) => {
    setFilters(updates)
  }, [setFilters])

  const clearFilters = useCallback(() => {
    resetFilters()
  }, [resetFilters])

  const hasActiveFilters = useCallback(() => {
    return Object.keys(filters).some(key => {
      const value = filters[key as keyof LeadFilters]
      return value !== undefined && value !== '' && value !== 0
    })
  }, [filters])

  const getActiveFiltersCount = useCallback(() => {
    return Object.keys(filters).filter(key => {
      const value = filters[key as keyof LeadFilters]
      return value !== undefined && value !== '' && value !== 0
    }).length
  }, [filters])

  return {
    filters,
    updateFilter,
    updateMultipleFilters,
    clearFilters,
    hasActiveFilters,
    getActiveFiltersCount,
  }
}
