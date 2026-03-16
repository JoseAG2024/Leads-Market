import { useState } from 'react'
import { CreditCard, Wallet, CheckCircle, Loader2, Info } from 'lucide-react'
import { useAppStore } from '@/stores/useAppStore'
import { useApi } from '@/hooks/useApi'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'

type Package = {
  id: number
  credits: number
  price: number
  popular?: boolean
}

const packages: Package[] = [
  { id: 1, credits: 100, price: 10 },
  { id: 2, credits: 500, price: 45 },
  { id: 3, credits: 1000, price: 80, popular: true },
  { id: 4, credits: 2500, price: 180 },
  { id: 5, credits: 5000, price: 350 },
]

export default function Recharge() {
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null)
  const [customAmount, setCustomAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const { user, setUser } = useAppStore((state) => state)
  const { rechargeCredits } = useApi()

  const handlePackageSelect = (pkg: Package) => {
    setSelectedPackage(pkg)
    setCustomAmount('')
  }

  const handleCustomAmount = (value: string) => {
    setSelectedPackage(null)
    setCustomAmount(value)
  }

  const handleRecharge = async () => {
    const amount = selectedPackage ? selectedPackage.price : parseInt(customAmount) || 0
    const credits = selectedPackage ? selectedPackage.credits : Math.floor(amount / 0.1)

    if (amount < 10) {
      alert('El monto mínimo de recarga es $10 USD')
      return
    }

    setLoading(true)
    const result = await rechargeCredits({ monto: amount })
    if (result.success && result.data) {
      setUser(result.data)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    }
    setLoading(false)
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Recargar Créditos
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          Añade créditos a tu cuenta para comprar leads y plugins
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-6">
              Paquetes de Créditos
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {packages.map((pkg) => (
                <button
                  key={pkg.id}
                  onClick={() => handlePackageSelect(pkg)}
                  className={`
                    relative p-6 rounded-xl border-2 transition-all
                    ${selectedPackage?.id === pkg.id
                      ? 'border-sky-500 dark:border-sky-400 bg-sky-50 dark:bg-sky-900/20'
                      : pkg.popular
                      ? 'border-amber-400 dark:border-amber-500'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                    }
                  `}
                >
                  {pkg.popular && (
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                      <span className="bg-amber-500 text-white text-xs font-medium px-3 py-1 rounded-full">
                        Más popular
                      </span>
                    </div>
                  )}
                  <div className="text-center">
                    <p className="text-4xl font-bold text-slate-900 dark:text-white">
                      {pkg.credits.toLocaleString()}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                      créditos
                    </p>
                    <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                      <p className="text-2xl font-bold text-sky-600 dark:text-sky-400">
                        ${pkg.price}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-500">
                        USD
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
              <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-4">
                O monto personalizado (mínimo $10 USD)
              </h3>
              <div className="flex gap-3">
                <div className="flex-1">
                  <Input
                    type="number"
                    placeholder="Monto en USD"
                    value={customAmount}
                    onChange={(e) => handleCustomAmount(e.target.value)}
                    min="10"
                    step="1"
                  />
                </div>
                <Button
                  variant="primary"
                  onClick={handleRecharge}
                  disabled={!selectedPackage && !customAmount}
                  loading={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 size={18} className="mr-2 animate-spin" />
                      Procesando...
                    </>
                  ) : (
                    <>
                      <CreditCard size={18} className="mr-2" />
                      Recargar
                    </>
                  )}
                </Button>
              </div>
            </div>

            {success && (
              <div className="mt-6 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                <div className="flex items-center gap-3">
                  <CheckCircle className="text-emerald-600 dark:text-emerald-400" size={20} />
                  <p className="text-sm text-emerald-800 dark:text-emerald-300">
                    ¡Recarga exitosa! Tus créditos han sido añadidos.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 bg-white dark:bg-slate-800 rounded-xl shadow-sm p-6">
            <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
              Métodos de pago
            </h3>
            <div className="flex flex-wrap gap-3">
              <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-900/50 rounded-lg">
                <CreditCard size={16} className="text-slate-600 dark:text-slate-400" />
                <span className="text-sm text-slate-700 dark:text-slate-300">Tarjeta de crédito</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-900/50 rounded-lg">
                <Wallet size={16} className="text-slate-600 dark:text-slate-400" />
                <span className="text-sm text-slate-700 dark:text-slate-300">PayPal</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-900/50 rounded-lg">
                <Wallet size={16} className="text-slate-600 dark:text-slate-400" />
                <span className="text-sm text-slate-700 dark:text-slate-300">Transferencia bancaria</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-6 sticky top-8">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
              Resumen de orden
            </h2>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600 dark:text-slate-400">
                  Paquete
                </span>
                <span className="text-sm font-medium text-slate-900 dark:text-white">
                  {selectedPackage
                    ? `${selectedPackage.credits.toLocaleString()} créditos`
                    : customAmount
                    ? `${Math.floor(parseInt(customAmount) / 0.1).toLocaleString()} créditos`
                    : 'No seleccionado'
                  }
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600 dark:text-slate-400">
                  Precio
                </span>
                <span className="text-sm font-medium text-slate-900 dark:text-white">
                  ${selectedPackage
                    ? selectedPackage.price
                    : customAmount
                    ? parseInt(customAmount)
                    : 0}{' '}
                  USD
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600 dark:text-slate-400">
                  IVA (16%)
                </span>
                <span className="text-sm font-medium text-slate-900 dark:text-white">
                  ${selectedPackage
                    ? (selectedPackage.price * 0.16).toFixed(2)
                    : customAmount
                    ? (parseInt(customAmount) * 0.16).toFixed(2)
                    : '0.00'}{' '}
                  USD
                </span>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                <div className="flex items-center justify-between">
                  <span className="text-base font-semibold text-slate-900 dark:text-white">
                    Total
                  </span>
                  <span className="text-xl font-bold text-sky-600 dark:text-sky-400">
                    ${selectedPackage
                      ? (selectedPackage.price * 1.16).toFixed(2)
                      : customAmount
                      ? (parseInt(customAmount) * 1.16).toFixed(2)
                      : '0.00'}{' '}
                    USD
                  </span>
                </div>
              </div>

              <div className="p-4 bg-sky-50 dark:bg-sky-900/20 rounded-lg">
                <div className="flex items-start gap-2">
                  <Info size={16} className="text-sky-600 dark:text-sky-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-sky-800 dark:text-sky-300">
                    Los créditos se añaden instantáneamente a tu cuenta. Los créditos no expiran.
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Saldo actual
                </p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">
                  {user?.creditos_disponibles?.toLocaleString() || 0}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
