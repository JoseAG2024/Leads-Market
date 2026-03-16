import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Mail, User, Lock } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { useAppStore } from '@/stores/useAppStore'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'

export default function Register() {
  const [nombreUsuario, setNombreUsuario] = useState('')
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [confirmarContrasena, setConfirmarContrasena] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const navigate = useNavigate()
  const { register } = useApi()
  const { setUser, setTokens } = useAppStore((state) => state.actions)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (contrasena !== confirmarContrasena) {
      setError('Las contraseñas no coinciden')
      return
    }

    setLoading(true)

    const result = await register({
      nombre_usuario: nombreUsuario,
      correo,
      contrasena
    })

    if (result.success && result.data) {
      setUser(result.data.user)
      setTokens(result.data.access_token, result.data.refresh_token)
      navigate('/')
    } else {
      setError(result.error || 'Registration failed')
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-900 px-4">
      <div className="max-w-md w-full space-y-8 bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-xl">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Crear Cuenta
          </h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            Únete a CRM Leads Ecosystem
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <Input
            id="nombre_usuario"
            label="Nombre de usuario"
            type="text"
            value={nombreUsuario}
            onChange={(e) => setNombreUsuario(e.target.value)}
            placeholder="Elige un nombre de usuario"
            required
            icon={<User size={18} />}
          />

          <Input
            id="correo"
            label="Correo electrónico"
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            placeholder="tu@ejemplo.com"
            required
            icon={<Mail size={18} />}
          />

          <Input
            id="contrasena"
            label="Contraseña"
            type="password"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            placeholder="Mínimo 8 caracteres"
            required
            icon={<Lock size={18} />}
          />

          <Input
            id="confirmar_contrasena"
            label="Confirmar contraseña"
            type="password"
            value={confirmarContrasena}
            onChange={(e) => setConfirmarContrasena(e.target.value)}
            placeholder="Confirma tu contraseña"
            required
            icon={<Lock size={18} />}
          />

          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            loading={loading}
            disabled={!nombreUsuario || !correo || !contrasena || !confirmarContrasena}
          >
            {loading ? 'Creando cuenta...' : 'Registrarse'}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="font-medium text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}