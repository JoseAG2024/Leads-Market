import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User, AuthTokens, Lead, PaginatedResponse, Plugin, Notification, Transaction, Activity, DashboardStats, LeadFilters } from '@/types'

interface AppState {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  
  leads: Lead[]
  totalLeads: number
  currentPage: number
  totalPages: number
  perPage: number
  
  filters: LeadFilters
  
  selectedLead: Lead | null
  view: 'list' | 'detail' | 'dashboard' | 'settings' | 'marketplace' | 'vault' | 'profile' | 'recharge' | 'plugin_seo_pro_dashboard'
  lastListView: string
  
  plugins: Plugin[]
  activePlugins: Plugin[]
  
  notifications: Notification[]
  unreadNotifications: number
  
  transactions: Transaction[]
  
  activities: Activity[]
  
  dashboardStats: DashboardStats | null
  
  ui: {
    menuOpen: boolean
    showWizard: boolean
    showFilters: boolean
    filterModalOpen: boolean
    darkMode: boolean
    sidebarOpen: boolean
  }
  
  actions: {
    setUser: (user: User | null) => void
    setTokens: (accessToken: string, refreshToken: string) => void
    clearAuth: () => void
    setLeads: (leads: Lead[]) => void
    setTotalLeads: (total: number) => void
    setCurrentPage: (page: number) => void
    setTotalPages: (pages: number) => void
    setPerPage: (perPage: number) => void
    setFilters: (filters: Partial<LeadFilters>) => void
    resetFilters: () => void
    setSelectedLead: (lead: Lead | null) => void
    setView: (view: AppState['view']) => void
    setPlugins: (plugins: Plugin[]) => void
    setNotifications: (notifications: Notification[]) => void
    markNotificationRead: (id: number) => void
    markAllNotificationsRead: () => void
    setTransactions: (transactions: Transaction[]) => void
    setActivities: (activities: Activity[]) => void
    setDashboardStats: (stats: DashboardStats) => void
    toggleMenu: () => void
    toggleWizard: () => void
    toggleFilters: () => void
    setFilterModalOpen: (open: boolean) => void
    toggleDarkMode: () => void
    toggleSidebar: () => void
  }
}

const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: localStorage.getItem('access_token') || null,
      refreshToken: localStorage.getItem('refresh_token') || null,
      isAuthenticated: false,

      leads: [],
      totalLeads: 0,
      currentPage: 1,
      totalPages: 1,
      perPage: 20,

      filters: {
        search: '',
        min_score: 0,
        min_rating: 0.0,
        min_reviews: 0,
        category: '',
        city: '',
        estado_crm: '',
        has_web: undefined,
        has_phone: undefined,
      },

      selectedLead: null,
      view: 'list',
      lastListView: 'list',

      plugins: [],
      activePlugins: [],

      notifications: [],
      unreadNotifications: 0,

      transactions: [],

      activities: [],

      dashboardStats: null,

      ui: {
        menuOpen: false,
        showWizard: false,
        showFilters: false,
        filterModalOpen: false,
        darkMode: localStorage.getItem('darkMode') === 'true',
        sidebarOpen: true,
      },

      actions: {
        setUser: (user) => set({ user, isAuthenticated: !!user }),

        setTokens: (accessToken, refreshToken) => {
          localStorage.setItem('access_token', accessToken)
          localStorage.setItem('refresh_token', refreshToken)
          set({ accessToken, refreshToken, isAuthenticated: true })
        },

        clearAuth: () => {
          localStorage.removeItem('access_token')
          localStorage.removeItem('refresh_token')
          set({
            user: null,
            accessToken: null,
            refreshToken: null,
            isAuthenticated: false
          })
        },

        setLeads: (leads) => set({ leads }),

        setTotalLeads: (total) => set({ totalLeads: total }),

        setCurrentPage: (page) => set({ currentPage: page }),

        setTotalPages: (pages) => set({ totalPages: pages }),

        setPerPage: (perPage) => set({ perPage }),

        setFilters: (newFilters) => set((state) => ({
          filters: { ...state.filters, ...newFilters },
          currentPage: 1
        })),

        resetFilters: () => set({
          filters: {
            search: '',
            min_score: 0,
            min_rating: 0.0,
            min_reviews: 0,
            category: '',
            city: '',
            estado_crm: '',
            has_web: undefined,
            has_phone: undefined,
          },
          currentPage: 1
        }),

        setSelectedLead: (lead) => set({ 
          selectedLead: lead,
          view: lead ? 'detail' : get().view 
        }),

        setView: (view) => set((state) => ({
          view,
          lastListView: view !== 'list' && view !== 'detail' ? state.lastListView : state.lastListView
        })),

        setPlugins: (plugins) => set({ plugins, activePlugins: plugins.filter(p => p.tiene_licencia) }),

        setNotifications: (notifications) => set({ 
          notifications,
          unreadNotifications: notifications.filter(n => !n.leida).length
        }),

        markNotificationRead: (id) => set((state) => ({
          notifications: state.notifications.map(n => 
            n.id === id ? { ...n, leida: true } : n
          ),
          unreadNotifications: Math.max(0, state.unreadNotifications - 1)
        })),

        markAllNotificationsRead: () => set((state) => ({
          notifications: state.notifications.map(n => ({ ...n, leida: true })),
          unreadNotifications: 0
        })),

        setTransactions: (transactions) => set({ transactions }),

        setActivities: (activities) => set({ activities }),

        setDashboardStats: (stats) => set({ dashboardStats: stats }),

        toggleMenu: () => set((state) => ({ ui: { ...state.ui, menuOpen: !state.ui.menuOpen } })),

        toggleWizard: () => set((state) => ({ ui: { ...state.ui, showWizard: !state.ui.showWizard } })),

        toggleFilters: () => set((state) => ({ ui: { ...state.ui, showFilters: !state.ui.showFilters } })),

        setFilterModalOpen: (open) => set((state) => ({ ui: { ...state.ui, filterModalOpen: open } })),

        toggleDarkMode: () => {
          const newDarkMode = !get().ui.darkMode
          localStorage.setItem('darkMode', newDarkMode.toString())
          set((state) => ({ ui: { ...state.ui, darkMode: newDarkMode } }))
          document.documentElement.classList.toggle('dark', newDarkMode)
        },

        toggleSidebar: () => set((state) => ({ ui: { ...state.ui, sidebarOpen: !state.ui.sidebarOpen } })),
      },
    }),
    {
      name: 'crm-leads-store',
      partialize: ['user', 'accessToken', 'refreshToken', 'ui'],
    }
  )
)

export default useAppStore