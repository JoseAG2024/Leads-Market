import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Search, LogIn, UserPlus } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { useAppStore } from '@/stores/useAppStore'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'

export default function Login() {
  const [nombreUsuario, setNombreUsuario] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const navigate = useNavigate()
  const { login } = useApi()
  const { setUser, setTokens } = useAppStore((state) => state.actions)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const result = await login({ nombre_usuario: nombreUsuario, contrasena })

    if (result.success && result.data) {
      setUser(result.data.user)
      setTokens(result.data.access_token, result.data.refresh_token)
      navigate('/')
    } else {
      setError(result.error || 'Login failed')
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-900 px-4">
      <div className="max-w-md w-full space-y-8 bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-xl">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            CRM Leads
          </h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            Inicia sesión para gestionar tus leads
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <Input
            id="nombre_usuario"
            label="Nombre de usuario"
            type="text"
            value={nombreUsuario}
            onChange={(e) => setNombreUsuario(e.target.value)}
            error={error}
            placeholder="Ingresa tu nombre de usuario"
          />

          <Input
            id="contrasena"
            label="Contraseña"
            type="password"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            error={error}
            placeholder="Ingresa tu contraseña"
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
            disabled={!nombreUsuario || !contrasena}
          >
            Iniciar Sesión
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            ¿No tienes cuenta?{' '}
            <Link to="/registro" className="font-medium text-sky-600 dark:text-sky-400 hover:text-sky-500 dark:hover:text-sky-300">
              Regístrate gratis
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}