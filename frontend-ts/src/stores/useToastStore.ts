import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type NotificationType = 'success' | 'error' | 'warning' | 'info'

interface Notification {
  id: string
  type: NotificationType
  title: string
  message?: string
  duration?: number
}

interface ToastState {
  notifications: Notification[]
  show: (notification: Omit<Notification, 'id'>) => void
  hide: (id: string) => void
  clear: () => void
}

export const useToastStore = create<ToastState>()(
  persist(
    (set) => ({
      notifications: [],
      show: (notification) => {
        const id = Math.random().toString(36).substring(7)
        const newNotification = { ...notification, id }

        set((state) => ({
          notifications: [...state.notifications, newNotification],
        }))

        if (notification.duration !== 0) {
          setTimeout(() => {
            set((state) => ({
              notifications: state.notifications.filter((n) => n.id !== id),
            }))
          }, notification.duration || 5000)
        }
      },
      hide: (id) =>
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== id),
        })),
      clear: () => set({ notifications: [] }),
    }),
    {
      name: 'toast-storage',
      partialize: (state) => ({ notifications: [] }),
    }
  )
)
