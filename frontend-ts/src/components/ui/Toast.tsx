import { XCircle, CheckCircle, AlertTriangle, Info, X } from 'lucide-react'
import { useToastStore } from '@/stores/useToastStore'

const iconMap = {
  success: <CheckCircle className="text-emerald-600 dark:text-emerald-400" size={20} />,
  error: <XCircle className="text-red-600 dark:text-red-400" size={20} />,
  warning: <AlertTriangle className="text-amber-600 dark:text-amber-400" size={20} />,
  info: <Info className="text-sky-600 dark:text-sky-400" size={20} />,
}

const colorMap = {
  success: 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800',
  error: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800',
  warning: 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800',
  info: 'bg-sky-50 dark:bg-sky-900/20 border-sky-200 dark:border-sky-800',
}

const titleColorMap = {
  success: 'text-emerald-900 dark:text-emerald-300',
  error: 'text-red-900 dark:text-red-300',
  warning: 'text-amber-900 dark:text-amber-300',
  info: 'text-sky-900 dark:text-sky-300',
}

export default function Toast() {
  const { notifications, hide } = useToastStore()

  if (notifications.length === 0) return null

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-3">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`
            ${colorMap[notification.type]}
            border rounded-lg shadow-lg p-4 min-w-[320px] max-w-md
            animate-in slide-in-from-right-4 fade-in duration-200
          `}
        >
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 mt-0.5">
              {iconMap[notification.type]}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className={`font-semibold ${titleColorMap[notification.type]} mb-1`}>
                {notification.title}
              </h4>
              {notification.message && (
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {notification.message}
                </p>
              )}
            </div>
            <button
              onClick={() => hide(notification.id)}
              className="flex-shrink-0 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

export const toast = {
  success: (title: string, message?: string, duration?: number) => {
    const { show } = useToastStore.getState()
    show({ type: 'success', title, message, duration })
  },
  error: (title: string, message?: string, duration?: number) => {
    const { show } = useToastStore.getState()
    show({ type: 'error', title, message, duration })
  },
  warning: (title: string, message?: string, duration?: number) => {
    const { show } = useToastStore.getState()
    show({ type: 'warning', title, message, duration })
  },
  info: (title: string, message?: string, duration?: number) => {
    const { show } = useToastStore.getState()
    show({ type: 'info', title, message, duration })
  },
}
