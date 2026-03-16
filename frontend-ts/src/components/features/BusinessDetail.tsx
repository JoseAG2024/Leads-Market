import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Phone, Globe, MapPin, Star, MessageSquare, DollarSign, AlertTriangle, TrendingUp, Calendar, Building, CheckCircle, XCircle, Copy, ExternalLink } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { useAppStore } from '@/stores/useAppStore'
import type { LeadDetail } from '@/types'
import Button from '@/components/ui/Button'
import Skeleton from '@/components/ui/Skeleton'
import EmptyState from '@/components/ui/EmptyState'

export default function BusinessDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { fetchLead } = useApi()
  const { setSelectedLead } = useAppStore((state) => state.actions)
  const [loading, setLoading] = useState(true)
  const [lead, setLead] = useState<LeadDetail | null>(null)
  const [error, setError] = useState('')
  const [copying, setCopying] = useState(false)

  useEffect(() => {
    if (id) {
      loadLead(parseInt(id))
    }
  }, [id])

  const loadLead = async (leadId: number) => {
    setLoading(true)
    const result = await fetchLead(leadId)
    if (result.success && result.data) {
      setLead(result.data)
      setSelectedLead(result.data)
    } else {
      setError(result.error || 'Failed to load lead')
    }
    setLoading(false)
  }

  const handleBack = () => {
    navigate('/leads')
  }

  const handleCopy = async (text: string) => {
    await navigator.clipboard.writeText(text)
    setCopying(true)
    setTimeout(() => setCopying(false), 2000)
  }

  const getScoreColor = (score: number) => {
    if (score >= 70) return 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30'
    if (score >= 40) return 'text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/30'
    return 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800'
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

  const getEnrichmentColor = (estado: string) => {
    const map: Record<string, string> = {
      'Crudo': 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300',
      'Enriqueciendo': 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-300',
      'Premium': 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-300',
    }
    return map[estado] || map['Crudo']
  }

  if (loading) {
    return (
      <div className="p-8">
        <Button variant="ghost" onClick={handleBack} className="mb-6">
          <ArrowLeft size={18} className="mr-2" />
          Volver a Leads
        </Button>
        <Skeleton variant="default" className="h-64 w-full mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton variant="default" className="h-48" />
          <Skeleton variant="default" className="h-48" />
          <Skeleton variant="default" className="h-48" />
        </div>
      </div>
    )
  }

  if (error || !lead) {
    return (
      <div className="p-8">
        <EmptyState
          icon={<AlertTriangle size={64} />}
          title={error || 'Lead no encontrado'}
          description="El lead que buscas no existe o fue eliminado"
          action={{
            label: 'Volver a Leads',
            onClick: handleBack
          }}
        />
      </div>
    )
  }

  return (
    <div className="p-8">
      <div className="mb-6">
        <Button variant="ghost" onClick={handleBack}>
          <ArrowLeft size={18} className="mr-2" />
          Volver a Leads
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                  {lead.nombre}
                </h1>
                <div className="flex items-center gap-3 flex-wrap">
                  {lead.gasta_en_ads && (
                    <span className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300 px-3 py-1 rounded-full text-sm font-medium">
                      Gasta en Ads
                    </span>
                  )}
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getCRMStatusColor(lead.estado_crm || 'Nuevo')}`}>
                    {lead.estado_crm || 'Nuevo'}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getEnrichmentColor(lead.estado_enriquecimiento)}`}>
                    {lead.estado_enriquecimiento}
                  </span>
                  {lead.es_reclamado && (
                    <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 px-3 py-1 rounded-full text-sm font-medium">
                      Reclamado
                    </span>
                  )}
                </div>
              </div>
              <div className="text-right">
                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl ${getScoreColor(lead.score_ia)}`}>
                  <span className="text-3xl font-bold">{lead.score_ia}</span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Score IA</p>
              </div>
            </div>

            {lead.descripcion && (
              <p className="text-slate-600 dark:text-slate-400 mb-4">
                {lead.descripcion}
              </p>
            )}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span className="text-sm text-slate-700 dark:text-slate-300">
                  {lead.calificacion?.toFixed(1)} ({lead.total_resenas} reseñas)
                </span>
              </div>
              {lead.categoria_principal && (
                <div className="flex items-center gap-2">
                  <Building className="w-4 h-4 text-slate-500" />
                  <span className="text-sm text-slate-700 dark:text-slate-300">
                    {lead.categoria_principal}
                  </span>
                </div>
              )}
              {lead.rango_precio && (
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-slate-500" />
                  <span className="text-sm text-slate-700 dark:text-slate-300">
                    {lead.rango_precio}
                  </span>
                </div>
              )}
              {lead.ciudad && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-500" />
                  <span className="text-sm text-slate-700 dark:text-slate-300">
                    {lead.ciudad}, {lead.pais}
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-3">
              {lead.sitio_web && (
                <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-slate-500" />
                    <span className="text-sm text-slate-700 dark:text-slate-300 truncate">
                      {lead.sitio_web}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={lead.sitio_web}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sky-600 dark:text-sky-400 hover:text-sky-500"
                    >
                      <ExternalLink size={16} />
                    </a>
                    <button
                      onClick={() => handleCopy(lead.sitio_web!)}
                      className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                    >
                      <Copy size={16} />
                    </button>
                  </div>
                </div>
              )}

              {lead.telefono && (
                <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-slate-500" />
                    <span className="text-sm text-slate-700 dark:text-slate-300">
                      {lead.telefono}
                    </span>
                  </div>
                  <button
                    onClick={() => handleCopy(lead.telefono!)}
                    className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                  >
                    <Copy size={16} />
                  </button>
                </div>
              )}

              {lead.direccion && (
                <div className="flex items-center gap-2 p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
                  <MapPin className="w-4 h-4 text-slate-500" />
                  <span className="text-sm text-slate-700 dark:text-slate-300">
                    {lead.direccion}
                  </span>
                </div>
              )}

              {lead.enlace_maps && (
                <a
                  href={lead.enlace_maps}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                >
                  <MapPin size={18} />
                  Ver en Google Maps
                </a>
              )}
            </div>
          </div>

          {(lead.competidores && lead.competidores.length > 0) && (
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-6">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                Competidores
              </h2>
              <div className="space-y-2">
                {lead.competidores.map((competidor, index) => (
                  <div key={index} className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
                    <p className="text-sm text-slate-700 dark:text-slate-300">
                      {competidor}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(lead.palabras_clave_resenas && lead.palabras_clave_resenas.length > 0) && (
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-6">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                Palabras Clave de Reseñas
              </h2>
              <div className="flex flex-wrap gap-2">
                {lead.palabras_clave_resenas.map((palabra, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-sky-100 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 rounded-full text-sm"
                  >
                    {palabra}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
              Notas y Actividad
            </h2>
            <Button
              variant="secondary"
              className="w-full"
              onClick={() => alert('Add note functionality')}
            >
              <MessageSquare size={18} className="mr-2" />
              Añadir Nota
            </Button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
              Estado CRM
            </h2>
            <select
              value={lead.estado_crm || 'Nuevo'}
              className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            >
              <option value="Nuevo">Nuevo</option>
              <option value="Contactado">Contactado</option>
              <option value="Reunión">Reunión</option>
              <option value="Ganado">Ganado</option>
              <option value="Perdido">Perdido</option>
            </select>

            <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                Primer contacto
              </p>
              <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                <Calendar size={16} />
                <span>
                  {new Date(lead.fecha_creacion).toLocaleDateString('es-MX')}
                </span>
              </div>
            </div>

            <div className="mt-4">
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                Última actualización
              </p>
              <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                <TrendingUp size={16} />
                <span>
                  {new Date(lead.fecha_actualizacion).toLocaleDateString('es-MX')}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
              Score IA
            </h2>
            <div className="text-center">
              <div className={`inline-flex items-center justify-center w-24 h-24 rounded-2xl ${getScoreColor(lead.score_ia)} mb-4`}>
                <span className="text-5xl font-bold">{lead.score_ia}</span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {lead.score_ia >= 70
                  ? 'Lead caliente - Prioridad alta'
                  : lead.score_ia >= 40
                  ? 'Lead tibio - Prioridad media'
                  : 'Lead frío - Prioridad baja'}
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
              Acciones Rápidas
            </h2>
            <div className="space-y-2">
              <Button variant="primary" className="w-full">
                <Phone size={18} className="mr-2" />
                Llamar
              </Button>
              <Button variant="secondary" className="w-full">
                <MessageSquare size={18} className="mr-2" />
                Enviar Mensaje
              </Button>
              <Button variant="secondary" className="w-full">
                <Calendar size={18} className="mr-2" />
                Agendar Reunión
              </Button>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
              Detalles Técnicos
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-slate-600 dark:text-slate-400">
                  ID Externo
                </span>
                <span className="text-sm text-slate-900 dark:text-white font-mono">
                  {lead.id_externo}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-slate-600 dark:text-slate-400">
                  ID Interno
                </span>
                <span className="text-sm text-slate-900 dark:text-white font-mono">
                  #{lead.id}
                </span>
              </div>
              {lead.latitud && lead.longitud && (
                <>
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-600 dark:text-slate-400">
                      Latitud
                    </span>
                    <span className="text-sm text-slate-900 dark:text-white font-mono">
                      {lead.latitud.toFixed(6)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-600 dark:text-slate-400">
                      Longitud
                    </span>
                    <span className="text-sm text-slate-900 dark:text-white font-mono">
                      {lead.longitud.toFixed(6)}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
