import { useState } from 'react'
import { X, Filter, ChevronDown } from 'lucide-react'
import { useAppStore } from '@/stores/useAppStore'
import type { LeadFilters } from '@/types'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'

export default function FilterModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { filters, setFilters } = useAppStore()
  const [localFilters, setLocalFilters] = useState<LeadFilters>(filters)

  const handleApply = () => {
    setFilters(localFilters)
    onClose()
  }

  const handleReset = () => {
    setLocalFilters({
      search: '',
      min_score: undefined,
      max_score: undefined,
      min_rating: undefined,
      min_reviews: undefined,
      category: '',
      city: '',
      estado_crm: '',
      has_web: undefined,
      has_phone: undefined,
    })
    setFilters({})
    onClose()
  }

  const crmStatuses = ['Nuevo', 'Contactado', 'Reunión', 'Ganado', 'Perdido']
  const categories = [
    'Restaurantes',
    'Tecnología',
    'Servicios Profesionales',
    'Comercio',
    'Salud',
    'Educación',
  ]
  const cities = [
    'Ciudad de México',
    'Guadalajara',
    'Monterrey',
    'Puebla',
    'Tijuana',
    'León',
  ]

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Filtros de Búsqueda">
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Búsqueda
          </label>
          <Input
            type="text"
            placeholder="Nombre de empresa, categoría..."
            value={localFilters.search || ''}
            onChange={(e) => setLocalFilters({ ...localFilters, search: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Score IA Mínimo
            </label>
            <Input
              type="number"
              min="0"
              max="100"
              placeholder="0"
              value={localFilters.min_score || ''}
              onChange={(e) => setLocalFilters({ ...localFilters, min_score: e.target.value ? parseInt(e.target.value) : undefined })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Score IA Máximo
            </label>
            <Input
              type="number"
              min="0"
              max="100"
              placeholder="100"
              value={localFilters.max_score || ''}
              onChange={(e) => setLocalFilters({ ...localFilters, max_score: e.target.value ? parseInt(e.target.value) : undefined })}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Calificación Mínima
            </label>
            <Input
              type="number"
              min="0"
              max="5"
              step="0.1"
              placeholder="0"
              value={localFilters.min_rating || ''}
              onChange={(e) => setLocalFilters({ ...localFilters, min_rating: e.target.value ? parseFloat(e.target.value) : undefined })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Reseñas Mínimas
            </label>
            <Input
              type="number"
              min="0"
              placeholder="0"
              value={localFilters.min_reviews || ''}
              onChange={(e) => setLocalFilters({ ...localFilters, min_reviews: e.target.value ? parseInt(e.target.value) : undefined })}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Categoría
          </label>
          <select
            value={localFilters.category || ''}
            onChange={(e) => setLocalFilters({ ...localFilters, category: e.target.value })}
            className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
          >
            <option value="">Todas las categorías</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Ciudad
          </label>
          <select
            value={localFilters.city || ''}
            onChange={(e) => setLocalFilters({ ...localFilters, city: e.target.value })}
            className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
          >
            <option value="">Todas las ciudades</option>
            {cities.map(city => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Estado CRM
          </label>
          <select
            value={localFilters.estado_crm || ''}
            onChange={(e) => setLocalFilters({ ...localFilters, estado_crm: e.target.value })}
            className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
          >
            <option value="">Todos los estados</option>
            {crmStatuses.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>

        <div className="space-y-3">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={localFilters.has_web || false}
              onChange={(e) => setLocalFilters({ ...localFilters, has_web: e.target.checked || undefined })}
              className="w-4 h-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
            />
            <span className="text-sm text-slate-700 dark:text-slate-300">
              Tiene sitio web
            </span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={localFilters.has_phone || false}
              onChange={(e) => setLocalFilters({ ...localFilters, has_phone: e.target.checked || undefined })}
              className="w-4 h-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
            />
            <span className="text-sm text-slate-700 dark:text-slate-300">
              Tiene teléfono
            </span>
          </label>
        </div>

        <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
          <Button variant="secondary" onClick={handleReset} className="flex-1">
            Limpiar
          </Button>
          <Button variant="primary" onClick={handleApply} className="flex-1">
            Aplicar Filtros
          </Button>
        </div>
      </div>
    </Modal>
  )
}
