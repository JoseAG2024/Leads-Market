
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Filter, Play, FileText, Globe, AlertCircle } from 'lucide-react';
import { decryptPayload } from '../utils/crypto';

const API_BASE = 'http://localhost:5000/api';

const SEOWorkspace = ({ user, view }) => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    const fetchMyLeads = async () => {
      try {
        const res = await axios.get(`${API_BASE}/plugins/seo/my-leads`);
        const data = decryptPayload(res.data.payload);
        setLeads(data || []);
      } catch (err) {
        console.error("Error cargando leads de SEO", err);
      } finally {
        setLoading(false);
      }
    };

    if (user && view !== 'plugin_seo_pro_settings') fetchMyLeads();
  }, [user, view]);

  const filteredLeads = leads.filter(l => 
    l.nombre.toLowerCase().includes(filter.toLowerCase()) ||
    (l.ciudad && l.ciudad.toLowerCase().includes(filter.toLowerCase()))
  );

  if (view === 'plugin_seo_pro_settings') {
    return (
      <div className="p-8">
        <h2 className="text-3xl font-black text-slate-900 mb-8">Configuración SEO Pro</h2>
        <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm max-w-2xl">
          <p className="text-slate-500 font-medium mb-4">Configura tus claves de API para servicios externos (BYOK).</p>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Google PageSpeed API Key</label>
              <input type="password" className="w-full p-3 bg-slate-50 rounded-xl border-none font-bold text-slate-900" placeholder="AIzaSy..." />
            </div>
            <button className="bg-slate-900 text-white py-3 px-6 rounded-xl font-bold text-xs uppercase tracking-widest">Guardar</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 h-full flex flex-col">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">
            {view === 'plugin_seo_pro_audits' ? 'Mis Auditorías' : 'Dashboard SEO'}
          </h2>
          <p className="text-sm text-slate-500 font-medium">Gestiona auditorías y reportes para tus clientes.</p>
        </div>
        
        <div className="flex gap-4">
          <div className="relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-3 top-3" />
            <input 
              type="text" 
              placeholder="Buscar cliente..." 
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl font-bold text-sm focus:ring-2 focus:ring-sky-500 focus:border-transparent outline-none w-64"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[32px] border border-slate-200 shadow-sm flex-1 overflow-hidden flex flex-col">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mis Clientes Activos ({filteredLeads.length})</span>
          <button className="text-[10px] font-black text-sky-600 uppercase tracking-widest flex items-center gap-2 hover:bg-sky-50 px-3 py-1.5 rounded-lg transition-colors">
            <Filter className="w-3 h-3" /> Filtrar Vista
          </button>
        </div>
        
        <div className="overflow-y-auto flex-1 p-2">
          {loading ? (
            <div className="flex items-center justify-center h-40">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-600"></div>
            </div>
          ) : filteredLeads.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr>
                  <th className="p-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Cliente / Negocio</th>
                  <th className="p-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Ubicación</th>
                  <th className="p-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Estado SEO</th>
                  <th className="p-4 text-[9px] font-black text-slate-400 uppercase tracking-widest text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredLeads.map(lead => (
                  <tr key={lead.id} className="group hover:bg-slate-50 transition-colors">
                    <td className="p-4">
                      <div className="font-bold text-slate-900">{lead.nombre}</div>
                      {lead.sitio_web && (
                        <a href={lead.sitio_web} target="_blank" rel="noreferrer" className="text-xs text-sky-500 hover:underline flex items-center gap-1 mt-0.5">
                          <Globe className="w-3 h-3" /> {new URL(lead.sitio_web).hostname}
                        </a>
                      )}
                    </td>
                    <td className="p-4">
                      <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-1 rounded-md">
                        {lead.ciudad || 'N/A'}
                      </span>
                    </td>
                    <td className="p-4">
                      {lead.ultima_auditoria ? (
                        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">Auditado</span>
                      ) : (
                        <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded-md flex items-center gap-1 w-fit">
                           Pendiente
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-2 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-colors" title="Nueva Auditoría">
                          <Play className="w-4 h-4" />
                        </button>
                        <button className="p-2 bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 transition-colors" title="Ver Historial">
                          <FileText className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center p-12">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-300">
                <AlertCircle className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-black text-slate-900 mb-2">No tienes clientes asignados</h3>
              <p className="text-sm text-slate-500 max-w-xs mx-auto">
                Ve al Mercado o a la Bóveda y desbloquea leads para empezar a trabajar con ellos aquí.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SEOWorkspace;
