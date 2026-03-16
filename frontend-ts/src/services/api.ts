import axios from 'axios'
import type { User, AuthTokens, LoginCredentials, RegisterData, TokenRefreshRequest, TokenRefreshResponse, Lead, PaginatedResponse, LeadCreate, LeadUpdate, LeadFilters, DashboardStats, Plugin, PluginPurchase, Transaction, Notification, Activity } from '@/types'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const accessToken = localStorage.getItem('access_token')
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export const api = {
  auth: {
    login: async (credentials: LoginCredentials) => {
      const response = await apiClient.post<AuthTokens>('/auth/login', credentials)
      return response.data
    },

    registro: async (userData: RegisterData) => {
      const response = await apiClient.post<AuthTokens>('/auth/registro', userData)
      return response.data
    },

    me: async () => {
      const response = await apiClient.get<User>('/auth/me')
      return response.data
    },

    refresh: async (tokens: TokenRefreshRequest) => {
      const response = await apiClient.post<TokenRefreshResponse>('/auth/refresh', tokens)
      return response.data
    },

    logout: async (tokens: TokenRefreshRequest) => {
      const response = await apiClient.post<{ message: string }>('/auth/logout', tokens)
      return response.data
    },
  },

  leads: {
    list: async (filters: LeadFilters) => {
      const response = await apiClient.get<PaginatedResponse<Lead>>('/leads', { params: filters })
      return response.data
    },

    get: async (id: number) => {
      const response = await apiClient.get<Lead>(`/leads/${id}`)
      return response.data
    },

    create: async (data: LeadCreate) => {
      const response = await apiClient.post<Lead>('/leads', data)
      return response.data
    },

    update: async (id: number, data: LeadUpdate) => {
      const response = await apiClient.put<Lead>(`/leads/${id}`, data)
      return response.data
    },

    delete: async (id: number) => {
      const response = await apiClient.delete(`/leads/${id}`)
      return response.data
    },

    purchase: async (purchase: { lead_id: number }) => {
      const response = await apiClient.post<Lead>(`/leads/${purchase.lead_id}/comprar`)
      return response.data
    },

    getDashboardStats: async () => {
      const response = await apiClient.get<DashboardStats>('/dashboard/stats')
      return response.data
    },

    stats: async () => {
      const response = await apiClient.get<DashboardStats>('/leads/stats')
      return response.data
    },
  },

  plugins: {
    list: async () => {
      const response = await apiClient.get<Plugin[]>('/plugins')
      return response.data
    },

    purchase: async (purchase: PluginPurchase) => {
      const response = await apiClient.post<{ message: string }>(`/plugins/adquirir/${purchase.plugin_id}`)
      return response.data
    },

    getMenus: async () => {
      const response = await apiClient.get<any[]>('/plugins/menus')
      return response.data
    },

    getNotifications: async () => {
      const response = await apiClient.get<Notification[]>('/plugins/notificaciones')
      return response.data
    },

    markNotificationRead: async (id: number) => {
      const response = await apiClient.patch<{ message: string }>(`/plugins/notificaciones/${id}/leer`)
      return response.data
    },

    getTransactions: async () => {
      const response = await apiClient.get<Transaction[]>('/plugins/billetera/historial')
      return response.data
    },

    getActivity: async () => {
      const response = await apiClient.get<Activity[]>('/plugins/actividad')
      return response.data
    },

    createInteraction: async (prospectoId: number, contenido: string, tipo: string = 'Nota') => {
      const response = await apiClient.post<{ message: string }>(`/plugins/crm/interacciones`, { prospecto_id, contenido, tipo })
      return response.data
    },

    getLeadInteractions: async (prospectoId: number) => {
      const response = await apiClient.get<any[]>(`/plugins/crm/interacciones/${prospectoId}`)
      return response.data
    },
  },

  settings: {
    getPublic: async () => {
      const response = await apiClient.get<any>('/settings/public')
      return response.data
    },

    getGlobal: async () => {
      const response = await apiClient.get<any>('/settings/global')
      return response.data
    },

    updateGlobal: async (config: any) => {
      const response = await apiClient.post<any>('/settings/global', config)
      return response.data
    },

    getAIConfig: async () => {
      const response = await apiClient.get<any>('/settings/ai')
      return response.data
    },

    updateAIConfig: async (config: any) => {
      const response = await apiClient.post<any>('/settings/ai', config)
      return response.data
    },
  },

  users: {
    transactions: async () => {
      const response = await apiClient.get<Transaction[]>('/usuarios/transacciones')
      return response.data
    },

    updateProfile: async (data: any) => {
      const response = await apiClient.put<User>('/usuarios/perfil', data)
      return response.data
    },

    recharge: async (data: { monto: number }) => {
      const response = await apiClient.post<User>('/usuarios/recargar', data)
      return response.data
    },

    getProfile: async () => {
      const response = await apiClient.get<User>('/usuarios/perfil')
      return response.data
    },
  },
}

export default apiClient