export interface Plugin {
  id: number
  nombre: string
  activo: boolean
  configuracion?: Record<string, any>
  tipo_cobro: 'compra_unica' | 'renta_mensual'
  precio_creditos: number
  tiene_licencia?: boolean
  licencia_expira?: string
  descripcion?: string
  caracteristicas?: string[]
}

export interface PluginMenuItem {
  label: string
  icon: string
  view: string
  sub_menu?: PluginSubMenuItem[]
}

export interface PluginSubMenuItem {
  label: string
  view: string
}

export interface PluginPurchase {
  plugin_id: number
}

export interface Transaction {
  id: number
  usuario_id: number
  monto: number
  tipo: string
  detalle?: string
  fecha: string
}

export interface Notification {
  id: number
  usuario_id: number
  titulo: string
  mensaje: string
  leida: boolean
  tipo: 'info' | 'success' | 'warning' | 'opportunity'
  fecha_creacion: string
}

export interface Activity {
  id: number
  usuario_id: number
  tipo: string
  descripcion?: string
  fecha: string
}