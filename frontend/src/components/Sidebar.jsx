import React from 'react';
import { Search, Database, Settings, Upload, Loader2, TrendingUp } from 'lucide-react';

const Sidebar = ({ 
  businesses, selectedId, setSelectedId, search, setSearch, 
  onImport, loading, setView 
}) => {
  return (
    <div className="w-full h-full flex flex-col bg-white">
      {/* Header adaptable */}
      <div className="p-4 border-b flex justify-between items-center bg-slate-900 text-white shrink-0">
        <h1 className="font-bold text-lg flex items-center gap-2 truncate" onClick={() => setView('dashboard')}>
          <Database className="text-sky-400 shrink-0" /> MapsCRM
        </h1>
        <div className="flex gap-2">
          <Settings className="w-5 h-5 cursor-pointer hover:text-sky-400" />
        </div>
      </div>

      {/* Herramientas de búsqueda e importación */}
      <div className="p-4 bg-slate-50 space-y-3 shrink-0 shadow-sm">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Buscar Empresa..." 
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button 
          onClick={onImport}
          className="w-full py-2.5 bg-sky-600 text-white rounded-lg flex items-center justify-center gap-2 font-bold text-sm hover:bg-sky-700 active:scale-95 transition-all"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} 
          IMPORTAR DATOS
        </button>
      </div>

      {/* Lista con scroll independiente */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
        {businesses.map(b => (
          <div 
            key={b.id} 
            onClick={() => setSelectedId(b.id)}
            className={`p-4 cursor-pointer hover:bg-sky-50 transition-colors ${selectedId === b.id ? 'bg-sky-50 border-l-4 border-l-sky-500' : 'bg-white'}`}
          >
            <div className="flex justify-between items-start gap-2">
              <h3 className="font-bold text-slate-800 text-sm line-clamp-1">{b.name}</h3>
              {b.spends_on_ads && <span className="shrink-0 text-[9px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded-sm font-black">ADS</span>}
            </div>
            <p className="text-xs text-slate-500 mt-1 truncate">{b.category}</p>
            <div className="mt-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center text-xs gap-1 text-amber-600 font-medium">
                <TrendingUp className="w-3 h-3" /> {b.rating} <span className="text-slate-400">({b.reviews_count})</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-tight ${
                b.score_label && b.score_label.includes('ALTA') ? 'bg-red-100 text-red-700' : 
                b.score_label && b.score_label.includes('MEDIA') ? 'bg-amber-100 text-amber-700' : 
                'bg-sky-100 text-sky-700'
              }`}>
                {b.score_label?.split(' ')[0]}
              </span>
            </div>
          </div>
        ))}
        {businesses.length === 0 && !loading && (
          <div className="p-8 text-center text-slate-400 text-sm italic">
            No se encontraron leads...
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;