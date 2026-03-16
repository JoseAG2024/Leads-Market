export interface LeadBase {
  nombre: string
  telefono?: string
  sitio_web?: string
  direccion?: string
  categoria_principal?: string
  calificacion?: number
  total_resenas?: number
  latitud?: number
  longitud?: number
  ciudad?: string
  pais?: string
}

export interface LeadCreate extends LeadBase {
  id_externo: string
}

export interface LeadUpdate {
  nombre?: string
  telefono?: string
  sitio_web?: string
  direccion?: string
  categoria_principal?: string
  calificacion?: number
  total_resenas?: number
  estado_crm?: string
}

export interface Lead extends LeadBase {
  id: number
  id_externo: string
  score_ia: number
  estado_enriquecimiento: 'Crudo' | 'Enriqueciendo' | 'Premium'
  estado_crm: string
  gasta_en_ads: boolean
  fecha_creacion: string
  fecha_actualizacion: string
}

export interface LeadDetail extends Lead {
  descripcion?: string
  competidores?: string[]
  palabras_clave_resenas?: string[]
  enlace_maps?: string
  rango_precio?: string
  es_reclamado: boolean
  datos_crudos?: Record<string, any>
}

export interface LeadFilters {
  search?: string
  min_score?: number
  min_rating?: number
  min_reviews?: number
  category?: string
  city?: string
  estado_crm?: string
  has_web?: boolean
  has_phone?: boolean
  page?: number
  per_page?: number
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  per_page: number
  total_pages: number
}

export interface LeadPurchase {
  lead_id: number
}

export interface DashboardStats {
  total_leads: number
  contactados: number
  ganados: number
  calientes: number
  tibios: number
  frios: number
}