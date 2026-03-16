import { useCallback, useEffect } from 'react'
import { useApi } from '@/hooks/useApi'
import { useAppStore } from '@/stores/useAppStore'
import { toast } from '@/components/ui/Toast'
import type { Notification } from '@/types'

export const useNotifications = () => {
  const { notifications, setNotifications, markNotificationRead, markAllNotificationsRead } = useAppStore()

  const loadNotifications = useCallback(async () => {
    const result = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/plugins/notificaciones`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
      },
    }).then(res => res.json())

    if (result) {
      setNotifications(result)
    }
  }, [setNotifications])

  const markAsRead = useCallback(async (id: number) => {
    await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/plugins/notificaciones/${id}/leer`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        'Content-Type': 'application/json',
      },
    })
    markNotificationRead(id)
  }, [markNotificationRead])

  const markAllAsRead = useCallback(async () => {
    markAllNotificationsRead()
    toast.success('Todas las notificaciones marcadas como leídas')
  }, [markAllNotificationsRead])

  const unreadCount = useCallback(() => {
    return notifications.filter(n => !n.leida).length
  }, [notifications])

  const getNotificationByType = useCallback((type: Notification['tipo']) => {
    return notifications.filter(n => n.tipo === type)
  }, [notifications])

  const getRecentNotifications = useCallback((limit: number = 10) => {
    return notifications
      .sort((a, b) => new Date(b.fecha_creacion).getTime() - new Date(a.fecha_creacion).getTime())
      .slice(0, limit)
  }, [notifications])

  const getNotificationsByDate = useCallback((date: string) => {
    return notifications.filter(n => {
      const notificationDate = new Date(n.fecha_creacion).toDateString()
      return notificationDate === new Date(date).toDateString()
    })
  }, [notifications])

  useEffect(() => {
    loadNotifications()
  }, [loadNotifications])

  return {
    notifications,
    unreadCount: unreadCount(),
    loadNotifications,
    markAsRead,
    markAllAsRead,
    getNotificationByType,
    getRecentNotifications,
    getNotificationsByDate,
  }
}
