import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Filter, MoreHorizontal, Star, ChevronDown, Phone, Globe, MapPin } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { useAppStore } from '@/stores/useAppStore'
import type { Lead, LeadFilters } from '@/types'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import Skeleton from '@/components/ui/Skeleton'
import EmptyState from '@/components/ui/EmptyState'
import FilterModal from '@/components/ui/FilterModal'

export default function LeadsList() {
  const navigate = useNavigate()
  const { fetchLeads } = useApi()
  const { 
    leads, 
    totalLeads, 
    setLeads, 
    setTotalLeads, 
    setCurrentPage, 
    setTotalPages, 
    setPerPage,
    filters,
    setFilters: resetFilters,
    setSelectedLead,
    ui,
    actions: { setFilterModalOpen }
  } = useAppStore()

  const { search, min_score, min_rating, min_reviews, category, city, estado_crm, page = 1 } = filters
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState(search || '')

  useEffect(() => {
    loadLeads()
  }, [page, filters])

  const loadLeads = async () => {
    setLoading(true)
    const result = await fetchLeads(filters)
    if (result.success && result.data) {
      setLeads(result.data.items)
      setTotalLeads(result.data.total)
      setCurrentPage(result.data.page)
      setTotalPages(result.data.total_pages)
    }
    setLoading(false)
  }

  const handleSearch = (value: string) => {
    setSearchTerm(value)
    setFilters({ search: value })
  }

  const handleFilterClick = () => {
    setFilterModalOpen(true)
  }

  const handleLeadClick = (lead: Lead) => {
    setSelectedLead(lead)
  }

  const getScoreColor = (score: number) => {
    if (score >= 70) return 'text-red-600 dark:text-red-400'
    if (score >= 40) return 'text-amber-600 dark:text-amber-400'
    return 'text-slate-600 dark:text-slate-400'
  }

  const getScoreBadge = (score: number) => {
    if (score >= 70) return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 border-red-300 dark:border-red-700'
    if (score >= 40) return 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700'
    return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
  }

  const getCRMStatusColor = (estado: string) => {
    const statusMap: Record<string, string> = {
      'Nuevo': 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-300',
      'Contactado': 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300',
      'Reunión': 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300',
      'Ganado': 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300',
      'Perdido': 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300',
    }
    return statusMap[estado] || 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
  }

  if (loading && leads.length === 0) {
    return (
      <div className="p-8">
        <div className="flex items-center gap-4 mb-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Leads
          </h1>
          <Button variant="ghost" onClick={handleFilterClick}>
            <Filter size={20} />
          </Button>
        </div>
        <Input
          placeholder="Buscar empresa..."
          value={searchTerm}
          onChange={(e) => handleSearch(e.target.value)}
          icon={<Search size={18} />}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <Skeleton key={i} />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="p-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Leads
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {totalLeads} leads en sistema
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={handleFilterClick} size="sm">
            <Filter size={18} />
            Filtros
          </Button>
        </div>
      </div>

      <div className="mb-6">
        <Input
          placeholder="Buscar empresa, categoría o ubicación..."
          value={searchTerm}
          onChange={(e) => handleSearch(e.target.value)}
          icon={<Search size={18} />}
        />
      </div>

      {leads.length === 0 ? (
        <EmptyState
          icon={<Search size={64} />}
          title="No se encontraron leads"
          description="Intenta ajustar los filtros o crear un nuevo lead"
          action={{
            label: 'Crear Lead',
            onClick: () => navigate('/leads/nuevo')
          }}
        />
      ) : (
        <>
          <div className="space-y-3">
            {leads.map((lead) => (
              <div
                key={lead.id}
                onClick={() => handleLeadClick(lead)}
                className="bg-white dark:bg-slate-800 rounded-lg shadow-sm hover:shadow-md transition-all cursor-pointer p-4 border border-slate-200 dark:border-slate-700"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-slate-900 dark:text-white">
                        {lead.nombre}
                      </h3>
                      {lead.gasta_en_ads && (
                        <span className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded text-xs font-medium">
                          ADS
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-400">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-amber-500" />
                        <span>{lead.calificacion.toFixed(1)}</span>
                        <span>({lead.total_resenas})</span>
                      </div>
                      <div className={`px-2 py-0.5 rounded text-xs font-medium ${getCRMStatusColor(lead.estado_crm || 'Nuevo')}`}>
                        {lead.estado_crm || 'Nuevo'}
                      </div>
                    </div>
                    {lead.categoria_principal && (
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {lead.categoria_principal}
                      </p>
                    )}
                    {lead.ciudad && (
                      <p className="text-sm text-slate-500 dark:text-slate-500 flex items-center gap-1">
                          <MapPin size={14} />
                          {lead.ciudad}, {lead.pais}
                        </p>
                    )}
                  </div>
                  <div className="ml-4 flex flex-col items-end gap-2">
                    <div className={`text-2xl font-bold ${getScoreColor(lead.score_ia)}`}>
                      {lead.score_ia}
                    </div>
                    <ChevronDown className="text-slate-400" size={16} />
                  </div>
                </div>

                {(lead.sitio_web || lead.telefono) && (
                  <div className="flex items-center gap-3 mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
                    {lead.sitio_web && (
                      <a
                        href={lead.sitio_web}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-sm text-sky-600 dark:text-sky-400 hover:underline"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Globe size={14} />
                        Sitio web
                      </a>
                    )}
                    {lead.telefono && (
                      <div className="flex items-center gap-1 text-sm text-slate-600 dark:text-slate-400">
                        <Phone size={14} />
                        {lead.telefono}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Mostrando {leads.length} de {totalLeads} leads
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => setCurrentPage(page - 1)}
              >
                Anterior
              </Button>
              <span className="text-sm text-slate-600 dark:text-slate-400">
                Página {page} de {totalPages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setCurrentPage(page + 1)}
              >
                Siguiente
              </Button>
            </div>
          </div>
        </>
      )}

      <FilterModal isOpen={ui.filterModalOpen} onClose={() => setFilterModalOpen(false)} />
    </div>
  )
}