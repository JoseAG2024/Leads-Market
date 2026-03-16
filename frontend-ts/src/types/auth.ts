export interface User {
  id: number
  nombre_usuario: string
  nombre?: string
  apellido?: string
  correo: string
  email?: string
  telefono?: string
  empresa?: string
  direccion?: string
  ciudad?: string
  pais?: string
  rol: 'administrador' | 'ayudante' | 'cliente'
  creditos: number
  creditos_disponibles?: number
  total_recargado?: number
  total_gastado?: number
  total_leads?: number
  plugins_activos?: number
  fecha_creacion: string
  fecha_registro?: string
  email_verificado?: boolean
  fecha_verificacion?: string
  dos_factor_activo?: boolean
}

export interface AuthTokens {
  access_token: string
  refresh_token: string
  token_type: string
  user: User
}

export interface LoginCredentials {
  nombre_usuario: string
  contrasena: string
}

export interface RegisterData {
  nombre_usuario: string
  correo: string
  contrasena: string
}

export interface TokenRefreshRequest {
  refresh_token: string
}

export interface TokenRefreshResponse {
  access_token: string
  token_type: string
}