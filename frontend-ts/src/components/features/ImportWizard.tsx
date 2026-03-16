import { useState } from 'react'
import { Upload, FileSpreadsheet, Loader2, CheckCircle, ArrowRight, X } from 'lucide-react'
import { useAppStore } from '@/stores/useAppStore'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'

type Step = 'upload' | 'mapping' | 'preview' | 'complete'

interface ColumnMapping {
  source: string
  target: string
}

export default function ImportWizard({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState<Step>('upload')
  const [loading, setLoading] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [headers, setHeaders] = useState<string[]>([])
  const [mapping, setMapping] = useState<ColumnMapping[]>([])
  const [preview, setPreview] = useState<any[]>([])

  const targetFields = [
    { value: 'nombre', label: 'Nombre de la empresa' },
    { value: 'telefono', label: 'Teléfono' },
    { value: 'sitio_web', label: 'Sitio web' },
    { value: 'direccion', label: 'Dirección' },
    { value: 'categoria_principal', label: 'Categoría' },
    { value: 'ciudad', label: 'Ciudad' },
    { value: 'pais', label: 'País' },
  ]

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
      setLoading(true)

      setTimeout(() => {
        setHeaders(['Company Name', 'Phone', 'Website', 'Address', 'Category', 'City', 'Country'])
        setPreview([
          { 'Company Name': 'Acme Corp', 'Phone': '+123456789', 'Website': 'acme.com', 'Address': '123 Main St', 'Category': 'Technology', 'City': 'New York', 'Country': 'USA' },
          { 'Company Name': 'Tech Solutions', 'Phone': '+987654321', 'Website': 'techsolutions.com', 'Address': '456 Oak Ave', 'Category': 'Services', 'City': 'Los Angeles', 'Country': 'USA' },
          { 'Company Name': 'Global Industries', 'Phone': '+111222333', 'Website': 'global.com', 'Address': '789 Pine Rd', 'Category': 'Manufacturing', 'City': 'Chicago', 'Country': 'USA' },
        ])
        setMapping(targetFields.map(field => ({ source: '', target: field.value })))
        setLoading(false)
        setStep('mapping')
      }, 1000)
    }
  }

  const handleMappingChange = (index: number, source: string) => {
    const newMapping = [...mapping]
    newMapping[index].source = source
    setMapping(newMapping)
  }

  const handlePreview = () => {
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      setStep('preview')
    }, 500)
  }

  const handleComplete = () => {
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      setStep('complete')
    }, 1500)
  }

  const handleClose = () => {
    if (step === 'complete') {
      onClose()
    }
  }

  return (
    <Modal isOpen onClose={handleClose} title="Importar Leads" size="xl">
      <div className="space-y-6">
        {step === 'upload' && (
          <div>
            <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-12 text-center hover:border-sky-500 dark:hover:border-sky-400 transition-colors">
              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleFileUpload}
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload" className="cursor-pointer">
                <FileSpreadsheet className="mx-auto mb-4 text-slate-400" size={48} />
                <p className="text-lg font-medium text-slate-900 dark:text-white mb-2">
                  Arrastra tu archivo aquí o haz clic para buscar
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  CSV, XLS, XLSX (máx 10MB)
                </p>
              </label>
            </div>

            {loading && (
              <div className="flex flex-col items-center gap-3 py-8">
                <Loader2 className="animate-spin text-sky-600" size={32} />
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Procesando archivo...
                </p>
              </div>
            )}
          </div>
        )}

        {step === 'mapping' && (
          <div>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
              Mapea las columnas de tu archivo con los campos del sistema
            </p>

            <div className="space-y-3">
              {targetFields.map((field, index) => (
                <div key={field.value} className="flex items-center gap-4">
                  <div className="flex-1">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {field.label}
                    </label>
                  </div>
                  <ArrowRight className="text-slate-400" size={18} />
                  <div className="flex-1">
                    <select
                      value={mapping[index]?.source || ''}
                      onChange={(e) => handleMappingChange(index, e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm"
                    >
                      <option value="">Seleccionar columna</option>
                      {headers.map(header => (
                        <option key={header} value={header}>{header}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setStep('upload')}>
                Atrás
              </Button>
              <Button
                variant="primary"
                onClick={handlePreview}
                disabled={mapping.filter(m => m.source).length === 0}
              >
                Continuar
              </Button>
            </div>
          </div>
        )}

        {step === 'preview' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Vista previa de {preview.length} registros
              </p>
              <Button variant="ghost" size="sm" onClick={() => setStep('mapping')}>
                Modificar mapeo
              </Button>
            </div>

            <div className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 dark:bg-slate-900/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium text-slate-700 dark:text-slate-300">
                      Nombre
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-slate-700 dark:text-slate-300">
                      Teléfono
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-slate-700 dark:text-slate-300">
                      Sitio web
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-slate-700 dark:text-slate-300">
                      Categoría
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {preview.map((row, index) => (
                    <tr key={index} className="border-t border-slate-200 dark:border-slate-700">
                      <td className="px-4 py-3 text-slate-900 dark:text-white">
                        {row['Company Name']}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                        {row.Phone}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                        {row.Website}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                        {row.Category}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {loading && (
              <div className="flex flex-col items-center gap-3 py-8">
                <Loader2 className="animate-spin text-sky-600" size={32} />
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Importando leads...
                </p>
              </div>
            )}

            <div className="mt-8 flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setStep('mapping')} disabled={loading}>
                Atrás
              </Button>
              <Button
                variant="primary"
                onClick={handleComplete}
                disabled={loading}
                loading={loading}
              >
                Importar {preview.length} leads
              </Button>
            </div>
          </div>
        )}

        {step === 'complete' && (
          <div className="text-center py-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full mb-4">
              <CheckCircle className="text-emerald-600 dark:text-emerald-400" size={32} />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
              ¡Importación completada!
            </h3>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              Se importaron {preview.length} leads exitosamente
            </p>
            <Button variant="primary" onClick={handleClose}>
              Ver Leads
            </Button>
          </div>
        )}
      </div>
    </Modal>
  )
}
