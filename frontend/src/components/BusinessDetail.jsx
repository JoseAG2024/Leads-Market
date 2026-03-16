import React from 'react';
import { Copy, FileText, Loader2, Mail, ExternalLink } from 'lucide-react';

const BusinessDetail = ({ 
  business, activeTab, setActiveTab, onRunAudit, 
  onUpdateStatus, onSaveNotes, loading, aiOutput, setBusiness 
}) => {
  return (
    <div className="flex flex-col min-h-full bg-slate-50">
      {/* Hero Section compacto en móvil */}
      <div className="p-5 md:p-8 bg-white border-b shadow-sm shrink-0">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl md:text-3xl font-black text-slate-900 leading-tight">{business.name}</h2>
            <span className="bg-green-600 text-white px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-tighter">
              {business.crm_status}
            </span>
          </div>
          <p className="text-xs md:text-sm text-slate-500 leading-relaxed max-w-2xl">{business.address}</p>
          
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 border-t border-slate-50 mt-2">
            <div className="flex items-center gap-1.5 text-amber-600 font-bold text-xs md:text-sm">
              <span>⭐ {business.rating}</span>
              <span className="text-slate-300 font-normal">({business.reviews_count} reseñas)</span>
            </div>
            <div className="px-2 py-1 bg-slate-100 rounded text-slate-600 font-bold text-[10px] uppercase">
              {business.category}
            </div>
            {business.website && (
              <a href={business.website} target="_blank" rel="noreferrer" className="text-sky-600 flex items-center gap-1 text-[10px] font-bold uppercase hover:underline">
                Web <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Tabs con scroll horizontal si es necesario */}
      <div className="bg-white border-b px-2 md:px-8 flex overflow-x-auto no-scrollbar shrink-0 sticky top-0 z-10">
        {['Diagnóstico', 'Proyecto', 'Gestión', 'Outreach'].map(tab => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab.toLowerCase())}
            className={`py-4 px-4 font-black text-[10px] md:text-xs border-b-2 transition-all whitespace-nowrap ${
              activeTab === tab.toLowerCase() ? 'border-sky-500 text-sky-600 bg-sky-50/30' : 'border-transparent text-slate-400'
            }`}
          >
            {tab.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Contenedor de Contenido */}
      <div className="p-4 md:p-8 flex-1">
        {activeTab === 'diagnóstico' && (
          <div className="max-w-4xl space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
              {(business.score_reasons || []).map((reason, i) => (
                <div key={i} className="bg-white p-4 rounded-2xl border border-slate-200 border-l-4 border-l-red-500 shadow-sm">
                  <h4 className="font-black text-red-700 text-[10px] uppercase mb-1 tracking-tight">Análisis de Riesgo</h4>
                  <p className="text-slate-700 text-xs md:text-sm font-medium mb-3 leading-relaxed">{reason}</p>
                  <button className="flex items-center gap-1 text-sky-600 text-[10px] font-black uppercase hover:opacity-70">
                    <Copy className="w-3 h-3" /> Copiar Pitch
                  </button>
                </div>
              ))}
            </div>
            <button 
              onClick={onRunAudit}
              disabled={loading}
              className="w-full md:w-auto bg-slate-900 text-white px-8 py-4 rounded-2xl font-black text-xs md:text-sm flex items-center justify-center gap-3 shadow-xl hover:bg-slate-800 active:scale-95 transition-all disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileText className="w-5 h-5" />} 
              EJECUTAR AUDITORÍA IA
            </button>
            {aiOutput && (
              <div className="bg-slate-900 rounded-2xl p-5 md:p-8 text-green-400 font-mono text-xs md:text-sm whitespace-pre-wrap border border-slate-700 shadow-2xl animate-in zoom-in-95">
                <span className="text-slate-500 mb-2 block"># RESPUESTA GEMINI-3-FLASH</span>
                {aiOutput}
              </div>
            )}
          </div>
        )}

        {activeTab === 'gestión' && (
          <div className="max-w-2xl bg-white p-5 md:p-8 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="font-black mb-4 text-xs md:text-sm uppercase text-slate-400 tracking-widest">Pipeline</h3>
            <div className="flex flex-wrap gap-2 mb-8">
              {['Nuevo', 'Contactado', 'Reunión', 'Ganado', 'Perdido'].map(st => (
                <button 
                  key={st}
                  onClick={() => onUpdateStatus(st)}
                  className={`px-3 py-2 rounded-xl text-[10px] md:text-xs font-black uppercase border transition-all ${
                    business.crm_status === st ? 'bg-sky-600 text-white border-sky-600 shadow-lg shadow-sky-200' : 'bg-slate-50 text-slate-400 border-slate-100 hover:bg-slate-100'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <h3 className="font-black mb-2 text-xs md:text-sm uppercase text-slate-400 tracking-widest">Notas</h3>
            <textarea 
              className="w-full h-48 p-4 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-sky-500/10 outline-none bg-slate-50 text-sm md:text-base font-medium text-slate-700"
              placeholder="Detalles de la reunión, objeciones, presupuesto..."
              value={business.private_notes || ''}
              onChange={(e) => setBusiness({...business, private_notes: e.target.value})}
            />
            <button onClick={onSaveNotes} className="mt-4 w-full md:w-auto bg-slate-900 text-white px-10 py-3 rounded-xl font-black text-xs md:text-sm uppercase tracking-widest hover:bg-slate-800 transition-all">
              Guardar
            </button>
          </div>
        )}

        {activeTab === 'outreach' && (
          <div className="max-w-md mx-auto py-12 text-center">
             <div className="w-16 h-16 bg-sky-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Mail className="w-8 h-8 text-sky-600" />
             </div>
             <h3 className="font-black text-xl mb-2">Redacción Inteligente</h3>
             <p className="text-slate-500 text-sm mb-8">Genera un email frío basado en los errores técnicos detectados en este negocio.</p>
             <button className="w-full bg-sky-600 text-white px-8 py-4 rounded-2xl font-black text-xs md:text-sm uppercase tracking-widest shadow-lg shadow-sky-200 hover:bg-sky-700 active:scale-95 transition-all">
                Generar Email
             </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BusinessDetail;