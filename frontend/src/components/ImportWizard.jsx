import React, { useState } from 'react';
import { Upload, ArrowRight, CheckCircle2, AlertCircle, Globe, Settings as SettingsIcon } from 'lucide-react';
import axios from 'axios';

const CORE_FIELDS = [
  { key: 'nombre', label: 'Nombre del Negocio', required: true },
  { key: 'id_externo', label: 'ID Único (place_id)', required: false },
  { key: 'sitio_web', label: 'Sitio Web', required: false },
  { key: 'telefono', label: 'Teléfono', required: false },
  { key: 'direccion', label: 'Dirección', required: false },
  { key: 'calificacion', label: 'Rating (0-5)', required: false },
  { key: 'total_resenas', label: 'Total Reseñas', required: false },
  { key: 'categoria_principal', label: 'Categoría', required: false },
];

const PROVIDER_PRESETS = {
  botasaurus: {
    nombre: 'name',
    id_externo: 'place_id',
    sitio_web: 'website',
    telefono: 'phone',
    direccion: 'address',
    calificacion: 'rating',
    total_resenas: 'reviews',
    categoria_principal: 'main_category'
  }
};

const ImportWizard = ({ onComplete, onCancel }) => {
  const [step, setStep] = useState(0); // 0: Provider, 1: Upload, 2: Mapping, 3: Processing
  const [provider, setProvider] = useState('custom'); // 'botasaurus' | 'custom'
  const [file, setFile] = useState(null);
  const [columns, setColumns] = useState([]);
  const [mapping, setMapping] = useState({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleFileChange = async (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;
    setFile(selectedFile);
    setLoading(true);

    // En un caso real, leeríamos los encabezados del archivo aquí
    // Por ahora simulamos que detectamos las columnas típicas
    const detectedCols = ['place_id', 'name', 'website', 'phone', 'rating', 'reviews', 'main_category', 'address', 'description', 'is_spending_on_ads'];
    setColumns(detectedCols);

    // Aplicar preset si el proveedor es Botasaurus
    if (provider === 'botasaurus') {
      setMapping(PROVIDER_PRESETS.botasaurus);
    }

    setStep(2);
    setLoading(false);
  };

  const executeImport = async () => {
    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('mapping', JSON.stringify(mapping));

    try {
      const res = await axios.post('http://localhost:5000/api/import', formData);
      setResult(res.data);
      setStep(3);
    } catch (err) {
      alert('Error en la importación: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-xl max-w-4xl mx-auto overflow-hidden">
      {/* HEADER */}
      <div className="bg-slate-900 p-6 text-white flex justify-between items-center">
        <div>
          <h2 className="text-xl font-black tracking-tight">Asistente de Importación</h2>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Paso {step + 1} de 4</p>
        </div>
        <button onClick={onCancel} className="text-slate-400 hover:text-white transition-colors">✕</button>
      </div>

      <div className="p-8">
        {step === 0 && (
          <div className="space-y-6">
            <h3 className="text-xl font-black text-slate-900 text-center mb-8">¿Cuál es el origen de tus datos?</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <button 
                onClick={() => { setProvider('botasaurus'); setStep(1); }}
                className="group p-8 rounded-3xl border-2 border-slate-100 hover:border-sky-500 hover:bg-sky-50 transition-all text-left relative overflow-hidden"
               >
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Globe className="w-24 h-24" />
                  </div>
                  <div className="w-12 h-12 bg-sky-100 rounded-2xl flex items-center justify-center text-sky-600 mb-4 group-hover:scale-110 transition-transform">
                    <Globe className="w-6 h-6" />
                  </div>
                  <h4 className="text-lg font-black text-slate-900 mb-2">Botasaurus G-Maps</h4>
                  <p className="text-sm text-slate-500 font-medium leading-relaxed">Configuración automática para leads extraídos con Botasaurus de Google Maps.</p>
               </button>

               <button 
                onClick={() => { setProvider('custom'); setStep(1); }}
                className="group p-8 rounded-3xl border-2 border-slate-100 hover:border-slate-900 hover:bg-slate-50 transition-all text-left relative overflow-hidden"
               >
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <SettingsIcon className="w-24 h-24" />
                  </div>
                  <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-900 mb-4 group-hover:scale-110 transition-transform">
                    <SettingsIcon className="w-6 h-6" />
                  </div>
                  <h4 className="text-lg font-black text-slate-900 mb-2">Personalizado</h4>
                  <p className="text-sm text-slate-500 font-medium leading-relaxed">Mapea manualmente cualquier archivo CSV o Excel de otros proveedores.</p>
               </button>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-sky-50 rounded-3xl flex items-center justify-center mx-auto mb-6 border-2 border-dashed border-sky-200">
              <Upload className="w-10 h-10 text-sky-500" />
            </div>
            <h3 className="text-xl font-black text-slate-900 mb-2">Sube tu archivo</h3>
            <p className="text-slate-500 text-sm mb-8 max-w-xs mx-auto">
              {provider === 'botasaurus' ? 'Sube el archivo XLSX generado por Botasaurus.' : 'Sube tu archivo XLSX, CSV o JSON.'}
            </p>
            <div className="flex justify-center gap-4">
               <button onClick={() => setStep(0)} className="px-8 py-4 font-black text-xs uppercase tracking-widest text-slate-400 hover:text-slate-600">Atrás</button>
               <label className="bg-sky-600 hover:bg-sky-700 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs cursor-pointer transition-all shadow-lg shadow-sky-500/20 active:scale-95 inline-block">
                Seleccionar Archivo
                <input type="file" onChange={handleFileChange} className="hidden" accept=".csv,.xlsx,.xls,.json" />
               </label>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6 p-4 bg-sky-50 rounded-2xl border border-sky-100">
              <AlertCircle className="w-5 h-5 text-sky-500" />
              <p className="text-xs text-sky-700 font-bold">
                {provider === 'botasaurus' 
                  ? 'Hemos pre-configurado el mapeo para Botasaurus. Revísalo antes de finalizar.' 
                  : 'Asocia las columnas de tu archivo con los campos del CRM.'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[400px] overflow-y-auto pr-2">
              {CORE_FIELDS.map(field => (
                <div key={field.key} className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                    {field.label} {field.required && <span className="text-red-500">*</span>}
                  </label>
                  <select 
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold outline-none focus:ring-2 focus:ring-sky-500/20"
                    value={mapping[field.key] || ''}
                    onChange={(e) => setMapping({...mapping, [field.key]: e.target.value})}
                  >
                    <option value="">-- No importar / Auto --</option>
                    {columns.map(col => <option key={col} value={col}>{col}</option>)}
                  </select>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-6 border-t border-slate-100 gap-4">
              <button onClick={() => setStep(1)} className="px-6 py-3 font-black text-xs uppercase tracking-widest text-slate-400 hover:text-slate-600">Atrás</button>
              <button 
                onClick={executeImport} 
                disabled={loading}
                className="bg-slate-900 text-white px-8 py-3 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/20 flex items-center gap-2"
              >
                {loading ? 'Procesando...' : 'Finalizar Importación'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="text-center py-12">
            <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-6" />
            <h3 className="text-2xl font-black text-slate-900 mb-2">¡Importación Exitosa!</h3>
            <div className="grid grid-cols-2 gap-4 max-w-xs mx-auto my-8">
              <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
                <p className="text-[10px] font-black text-emerald-600 uppercase mb-1">Nuevos</p>
                <p className="text-3xl font-black text-emerald-900">{result?.new || 0}</p>
              </div>
              <div className="bg-sky-50 p-4 rounded-2xl border border-sky-100">
                <p className="text-[10px] font-black text-sky-600 uppercase mb-1">Actualizados</p>
                <p className="text-3xl font-black text-sky-900">{result?.updated || 0}</p>
              </div>
            </div>
            <button 
              onClick={() => { onComplete(); onCancel(); }} 
              className="bg-slate-900 text-white px-12 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-slate-800 transition-all shadow-lg"
            >
              Cerrar y Ver Resultados
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImportWizard;