import { useState } from 'react'
import { Settings as SettingsIcon, Bell, Shield, Palette, Key, Save, Loader2 } from 'lucide-react'
import { useAppStore } from '@/stores/useAppStore'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'

type SettingsTab = 'notifications' | 'security' | 'appearance' | 'api'

export default function Settings() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('notifications')
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const { user } = useAppStore((state) => state)

  const handleSave = async () => {
    setLoading(true)
    await new Promise(resolve => setTimeout(resolve, 1000))
    setLoading(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const tabs = [
    { id: 'notifications' as SettingsTab, label: 'Notificaciones', icon: <Bell size={18} /> },
    { id: 'security' as SettingsTab, label: 'Seguridad', icon: <Shield size={18} /> },
    { id: 'appearance' as SettingsTab, label: 'Apariencia', icon: <Palette size={18} /> },
    { id: 'api' as SettingsTab, label: 'API Keys', icon: <Key size={18} /> },
  ]

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Configuración
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          Administra tus preferencias de la cuenta
        </p>
      </div>

      <div className="flex gap-6">
        <div className="w-64 flex-shrink-0">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-lg
                  ${activeTab === tab.id
                    ? 'bg-sky-100 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }
                `}
              >
                {tab.icon}
                <span className="font-medium">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-6">
            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Configuración de Notificaciones
                </h2>

                <div className="space-y-4">
                  <label className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">
                        Notificaciones por correo
                      </p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        Recibe alertas en tu email
                      </p>
                    </div>
                    <input type="checkbox" defaultChecked className="w-5 h-5 rounded" />
                  </label>

                  <label className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">
                        Oportunidades de leads
                      </p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        Sé notificado de nuevos leads relevantes
                      </p>
                    </div>
                    <input type="checkbox" defaultChecked className="w-5 h-5 rounded" />
                  </label>

                  <label className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">
                        Reportes semanales
                      </p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        Resumen de actividad semanal
                      </p>
                    </div>
                    <input type="checkbox" className="w-5 h-5 rounded" />
                  </label>
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Configuración de Seguridad
                </h2>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Contraseña actual
                    </label>
                    <Input type="password" placeholder="••••••••" />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Nueva contraseña
                    </label>
                    <Input type="password" placeholder="••••••••" />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Confirmar nueva contraseña
                    </label>
                    <Input type="password" placeholder="••••••••" />
                  </div>

                  <div className="pt-4">
                    <label className="flex items-center gap-2">
                      <input type="checkbox" className="w-4 h-4 rounded" />
                      <span className="text-sm text-slate-600 dark:text-slate-400">
                        Autenticación de dos factores
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'appearance' && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Apariencia
                </h2>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Tema
                    </label>
                    <select className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                      <option value="system">Sistema</option>
                      <option value="light">Claro</option>
                      <option value="dark">Oscuro</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Idioma
                    </label>
                    <select className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                      <option value="es">Español</option>
                      <option value="en">English</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'api' && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  API Keys
                </h2>

                <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                  <p className="text-sm text-amber-800 dark:text-amber-300">
                    Protege tus API Keys. Nunca las compartas con nadie.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-slate-900 dark:text-white">
                        Production Key
                      </span>
                      <Button variant="ghost" size="sm">
                        Regenerar
                      </Button>
                    </div>
                    <code className="text-sm text-slate-600 dark:text-slate-400 font-mono">
                      pk_live_xxxxxxxxxxxxxxxx
                    </code>
                  </div>

                  <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-slate-900 dark:text-white">
                        Test Key
                      </span>
                      <Button variant="ghost" size="sm">
                        Regenerar
                      </Button>
                    </div>
                    <code className="text-sm text-slate-600 dark:text-slate-400 font-mono">
                      pk_test_xxxxxxxxxxxxxxxx
                    </code>
                  </div>
                </div>

                <Button variant="secondary">
                  + Nueva API Key
                </Button>
              </div>
            )}

            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-3">
              <Button variant="secondary" disabled={loading}>
                Cancelar
              </Button>
              <Button
                variant="primary"
                onClick={handleSave}
                disabled={loading}
                loading={loading}
              >
                {saved ? (
                  <>
                    <SettingsIcon size={18} className="mr-2" />
                    Guardado
                  </>
                ) : (
                  <>
                    <Save size={18} className="mr-2" />
                    Guardar Cambios
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
