import { useState } from 'react'
import { User, Mail, MapPin, Building, Save, Camera, Loader2 } from 'lucide-react'
import { useAppStore } from '@/stores/useAppStore'
import { useApi } from '@/hooks/useApi'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'

export default function Profile() {
  const [loading, setLoading] = useState(false)
  const [editing, setEditing] = useState(false)
  const [saved, setSaved] = useState(false)
  const { user, setUser } = useAppStore((state) => state)
  const { updateProfile } = useApi()

  const [formData, setFormData] = useState({
    nombre: user?.nombre || '',
    apellido: user?.apellido || '',
    email: user?.email || '',
    telefono: user?.telefono || '',
    empresa: user?.empresa || '',
    direccion: user?.direccion || '',
    ciudad: user?.ciudad || '',
    pais: user?.pais || '',
  })

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSave = async () => {
    setLoading(true)
    const result = await updateProfile(formData)
    if (result.success && result.data) {
      setUser(result.data)
      setSaved(true)
      setEditing(false)
      setTimeout(() => setSaved(false), 3000)
    }
    setLoading(false)
  }

  const handleCancel = () => {
    setFormData({
      nombre: user?.nombre || '',
      apellido: user?.apellido || '',
      email: user?.email || '',
      telefono: user?.telefono || '',
      empresa: user?.empresa || '',
      direccion: user?.direccion || '',
      ciudad: user?.ciudad || '',
      pais: user?.pais || '',
    })
    setEditing(false)
  }

  const getInitials = () => {
    const first = formData.nombre?.charAt(0) || ''
    const last = formData.apellido?.charAt(0) || ''
    return (first + last).toUpperCase()
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Mi Perfil
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          Administra tu información personal
        </p>
      </div>

      <div className="max-w-3xl">
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm">
          <div className="p-6 border-b border-slate-200 dark:border-slate-700">
            <div className="flex items-start gap-6">
              <div className="relative">
                <div className="w-24 h-24 bg-sky-100 dark:bg-sky-900/30 rounded-full flex items-center justify-center">
                  <span className="text-3xl font-bold text-sky-600 dark:text-sky-400">
                    {getInitials()}
                  </span>
                </div>
                <button className="absolute -bottom-1 -right-1 w-8 h-8 bg-sky-600 dark:bg-sky-500 rounded-full flex items-center justify-center text-white hover:bg-sky-700 dark:hover:bg-sky-400 transition-colors">
                  <Camera size={14} />
                </button>
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                  {formData.nombre} {formData.apellido}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {formData.email}
                </p>
                <div className="mt-2 flex items-center gap-4">
                  <span className="text-sm text-slate-500 dark:text-slate-400">
                    Miembro desde: {new Date(user?.fecha_registro || '').toLocaleDateString('es-MX')}
                  </span>
                </div>
              </div>
              <div className="flex-shrink-0">
                {!editing ? (
                  <Button variant="secondary" onClick={() => setEditing(true)}>
                    Editar
                  </Button>
                ) : (
                  <div className="flex gap-2">
                    <Button variant="secondary" onClick={handleCancel} disabled={loading}>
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
                          <Save size={16} className="mr-2" />
                          Guardado
                        </>
                      ) : (
                        <>
                          <Save size={16} className="mr-2" />
                          Guardar
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Nombre
                </label>
                <Input
                  type="text"
                  value={formData.nombre}
                  onChange={(e) => handleChange('nombre', e.target.value)}
                  disabled={!editing}
                  icon={<User size={18} />}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Apellido
                </label>
                <Input
                  type="text"
                  value={formData.apellido}
                  onChange={(e) => handleChange('apellido', e.target.value)}
                  disabled={!editing}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Email
                </label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  disabled={!editing}
                  icon={<Mail size={18} />}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Teléfono
                </label>
                <Input
                  type="tel"
                  value={formData.telefono}
                  onChange={(e) => handleChange('telefono', e.target.value)}
                  disabled={!editing}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Empresa
                </label>
                <Input
                  type="text"
                  value={formData.empresa}
                  onChange={(e) => handleChange('empresa', e.target.value)}
                  disabled={!editing}
                  icon={<Building size={18} />}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Dirección
                </label>
                <Input
                  type="text"
                  value={formData.direccion}
                  onChange={(e) => handleChange('direccion', e.target.value)}
                  disabled={!editing}
                  icon={<MapPin size={18} />}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Ciudad
                </label>
                <Input
                  type="text"
                  value={formData.ciudad}
                  onChange={(e) => handleChange('ciudad', e.target.value)}
                  disabled={!editing}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  País
                </label>
                <Input
                  type="text"
                  value={formData.pais}
                  onChange={(e) => handleChange('pais', e.target.value)}
                  disabled={!editing}
                />
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                Estadísticas de cuenta
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Créditos disponibles
                  </p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">
                    {user?.creditos_disponibles?.toLocaleString() || 0}
                  </p>
                </div>
                <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Leads en sistema
                  </p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">
                    {user?.total_leads?.toLocaleString() || 0}
                  </p>
                </div>
                <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Plugins activos
                  </p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">
                    {user?.plugins_activos?.toLocaleString() || 0}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
