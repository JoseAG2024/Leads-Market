import { api } from '@/services/api'
import { useAppStore } from '@/stores/useAppStore'
import { useCallback } from 'react'

export const useApi = () => {
  const { setUser, clearAuth } = useAppStore((state) => state.actions)
  const accessToken = useAppStore((state) => state.accessToken)
  const refreshToken = useAppStore((state) => state.refreshToken)

  const login = useCallback(async (credentials) => {
    try {
      const response = await api.auth.login(credentials)
      setUser(response.user)
      return { success: true, data: response }
    } catch (error) {
      return { success: false, error: error.response?.data?.detail || 'Login failed' }
    }
  }, [setUser])

  const register = useCallback(async (userData) => {
    try {
      const response = await api.auth.registro(userData)
      setUser(response.user)
      return { success: true, data: response }
    } catch (error) {
      return { success: false, error: error.response?.data?.detail || 'Registration failed' }
    }
  }, [setUser])

  const refreshTokens = useCallback(async () => {
    if (!refreshToken) return { success: false }

    try {
      const response = await api.auth.refresh({ refresh_token: refreshToken })
      return { success: true, data: response }
    } catch (error) {
      clearAuth()
      return { success: false, error: 'Refresh failed' }
    }
  }, [refreshToken, clearAuth])

  const logout = useCallback(async () => {
    if (!refreshToken) return

    try {
      await api.auth.logout({ refresh_token: refreshToken })
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      clearAuth()
    }
  }, [refreshToken, clearAuth])

  const fetchLeads = useCallback(async (filters) => {
    try {
      const response = await api.leads.list(filters)
      return { success: true, data: response }
    } catch (error) {
      return { success: false, error: error.response?.data?.detail || 'Failed to fetch leads' }
    }
  }, [])

  const fetchLead = useCallback(async (id) => {
    try {
      const response = await api.leads.get(id)
      return { success: true, data: response }
    } catch (error) {
      return { success: false, error: error.response?.data?.detail || 'Failed to fetch lead' }
    }
  }, [])

  const createLead = useCallback(async (data) => {
    try {
      const response = await api.leads.create(data)
      return { success: true, data: response }
    } catch (error) {
      return { success: false, error: error.response?.data?.detail || 'Failed to create lead' }
    }
  }, [])

  const updateLead = useCallback(async (id, data) => {
    try {
      const response = await api.leads.update(id, data)
      return { success: true, data: response }
    } catch (error) {
      return { success: false, error: error.response?.data?.detail || 'Failed to update lead' }
    }
  }, [])

  const deleteLead = useCallback(async (id) => {
    try {
      const response = await api.leads.delete(id)
      return { success: true, data: response }
    } catch (error) {
      return { success: false, error: error.response?.data?.detail || 'Failed to delete lead' }
    }
  }, [])

  const fetchPlugins = useCallback(async () => {
    try {
      const response = await api.plugins.list()
      return { success: true, data: response }
    } catch (error) {
      return { success: false, error: error.response?.data?.detail || 'Failed to fetch plugins' }
    }
  }, [])

  const purchasePlugin = useCallback(async (pluginId) => {
    try {
      const response = await api.plugins.purchase({ plugin_id: pluginId })
      return { success: true, data: response }
    } catch (error) {
      return { success: false, error: error.response?.data?.detail || 'Failed to purchase plugin' }
    }
  }, [])

  const fetchDashboardStats = useCallback(async () => {
    try {
      const response = await api.leads.stats()
      return { success: true, data: response }
    } catch (error) {
      return { success: false, error: error.response?.data?.detail || 'Failed to fetch dashboard stats' }
    }
  }, [])

  const fetchTransactions = useCallback(async () => {
    try {
      const response = await api.users.transactions()
      return { success: true, data: response }
    } catch (error) {
      return { success: false, error: error.response?.data?.detail || 'Failed to fetch transactions' }
    }
  }, [])

  const updateProfile = useCallback(async (data) => {
    try {
      const response = await api.users.updateProfile(data)
      return { success: true, data: response }
    } catch (error) {
      return { success: false, error: error.response?.data?.detail || 'Failed to update profile' }
    }
  }, [])

  const rechargeCredits = useCallback(async (data) => {
    try {
      const response = await api.users.recharge(data)
      return { success: true, data: response }
    } catch (error) {
      return { success: false, error: error.response?.data?.detail || 'Failed to recharge credits' }
    }
  }, [])

  return {
    login,
    register,
    refreshTokens,
    logout,
    fetchLeads,
    fetchLead,
    createLead,
    updateLead,
    deleteLead,
    fetchPlugins,
    purchasePlugin,
    fetchDashboardStats,
    fetchTransactions,
    updateProfile,
    rechargeCredits,
    isAuthenticated: !!accessToken,
  }
}