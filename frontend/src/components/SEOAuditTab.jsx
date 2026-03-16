import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShieldCheck, Eye, MapPin, FileText, Globe, Mail, ChevronDown, CheckCircle2, AlertCircle, Zap, Search, Layout } from 'lucide-react';
import { decryptPayload } from '../utils/crypto';

const API_BASE = 'http://localhost:5000/api';

const agents = [
  { id: 'tecnico', name: 'SEO Técnico', sub: 'Estructura y Velocidad', icon: ShieldCheck },
  { id: 'visual', name: 'Identidad Visual', sub: 'Branding y Confianza', icon: Eye },
  { id: 'web_brief', name: 'Requisitos Web', sub: 'Briefing para Devs', icon: Layout },
  { id: 'maps', name: 'Maps Pro', sub: 'Optimización GMB', icon: MapPin },
  { id: 'copy', name: 'Copywriting', sub: 'Argumentos de Venta', icon: FileText },
  { id: 'outreach', name: 'Outreach', sub: 'Email Marketing', icon: Mail },
];

const SEOAuditTab = ({ lead, user }) => {
  const [activeSubTab, setActiveSubTab] = useState('diagnostico');
  const [activeAgent, setActiveAgent] = useState(null);
  const [audits, setAudits] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAudits();
  }, [lead.id]);

  const fetchAudits = async () => {
    try {
      const res = await axios.get(`${API_BASE}/plugins/seo/audits/${lead.id}`);
      setAudits(res.data || []);
    } catch (e) {
      console.error("Error cargando auditorías", e);
    }
  };

  const runAnalysis = async (agente) => {
    setLoading(true);
    try {
      await axios.post(`${API_BASE}/plugins/seo/analyze`, {
        prospecto_id: lead.id,
        agente: agente
      });
      fetchAudits();
    } catch (e) {
      alert("Error al ejecutar análisis: " + (e.response?.data?.detail || e.message));
    }
    setLoading(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* SUB-NAVEGACIÓN DEL PLUGIN */}
      <div className="flex gap-6 border-b border-slate-100 pb-2">
        {['diagnostico', 'proyecto', 'competencia'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveSubTab(tab)}
            className={`text-[10px] font-black uppercase tracking-widest transition-all ${
              activeSubTab === tab ? 'text-sky-600 border-b-2 border-sky-600 pb-2' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeSubTab === 'diagnostico' && (
        <>
          {/* SECCIÓN DIAGNÓSTICO (TARJETAS) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm relative group hover:shadow-md transition-all">
                <span className="absolute top-6 right-8 bg-red-50 text-red-600 text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full">Prioridad Alta</span>
                <h4 className="font-black text-xl text-slate-900 mb-2">Falta de Entidad Digital (E-E-A-T)</h4>
                <p className="text-sm text-slate-500 font-medium leading-relaxed mb-8 italic">"Infracción de 'Search Essentials': Negocio no verificable fuera de Maps."</p>
                <div className="space-y-3">
                    <button onClick={() => setActiveAgent('tecnico')} className="w-full bg-slate-50 text-slate-900 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-100 transition-all border border-slate-100">Ver Diagnóstico</button>
                    <button onClick={() => setActiveAgent('web_brief')} className="w-full bg-sky-600 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-sky-700 transition-all shadow-lg shadow-sky-100">Requisitos Web</button>
                </div>
              </div>

              <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm relative group hover:shadow-md transition-all">
                <span className="absolute top-6 right-8 bg-amber-50 text-amber-600 text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full">Corrección Mensual</span>
                <h4 className="font-black text-xl text-slate-900 mb-2">Déficit de Prueba Social</h4>
                <p className="text-sm text-slate-500 font-medium leading-relaxed mb-8 italic">"Rating actual ({lead.rating || '-'}) por debajo del umbral de confianza del sector (4.5)."</p>
                <div className="space-y-3">
                    <button onClick={() => setActiveAgent('visual')} className="w-full bg-slate-50 text-slate-900 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-100 transition-all border border-slate-100">Ver Diagnóstico</button>
                </div>
              </div>
          </div>

          <button className="w-full bg-sky-600 text-white p-6 rounded-[32px] font-black uppercase tracking-[0.2em] text-xs hover:bg-sky-700 transition-all shadow-xl shadow-sky-100 flex items-center justify-center gap-3">
              <FileText className="w-5 h-5" /> Reporte de Conformidad
          </button>

          {/* MÓDULOS DE IMPLEMENTACIÓN (Checklists) */}
          <div className="pt-4">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-6">Módulos de Implementación</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {agents.map((agent) => {
                const Icon = agent.icon;
                const isGenerated = audits.some(a => a.agente === agent.id);
                return (
                  <button
                    key={agent.id}
                    onClick={() => setActiveAgent(agent.id)}
                    className={`p-6 rounded-[32px] border transition-all text-left flex items-center gap-4 group ${
                      activeAgent === agent.id 
                      ? 'bg-slate-900 border-slate-900 text-white shadow-xl scale-[1.02]' 
                      : 'bg-white border-slate-100 hover:border-sky-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${
                      activeAgent === agent.id ? 'bg-white/10' : 'bg-slate-50 group-hover:bg-sky-50'
                    }`}>
                      <Icon className={`w-6 h-6 ${activeAgent === agent.id ? 'text-sky-400' : 'text-slate-400 group-hover:text-sky-600'}`} />
                    </div>
                    <div>
                      <p className="font-black text-sm">{agent.name}</p>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{agent.sub}</p>
                    </div>
                    {isGenerated && <CheckCircle2 className="w-4 h-4 ml-auto text-emerald-500" />}
                  </button>
                );
              })}
            </div>
          </div>

          {activeAgent && (
            <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden animate-in slide-in-from-bottom-4">
              <div className="p-8 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-black text-xl text-slate-900">Hoja de Ruta: {agents.find(a => a.id === activeAgent).name}</h3>
                {!audits.find(a => a.agente === activeAgent) && (
                  <button onClick={() => runAnalysis(activeAgent)} disabled={loading} className="bg-sky-600 text-white px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-sky-700 disabled:opacity-50">
                    {loading ? 'Generando...' : 'Generar'}
                  </button>
                )}
              </div>
              <div className="p-8">
                {audits.find(a => a.agente === activeAgent) ? (
                  <div className="space-y-4">
                    {Array.isArray(audits.find(a => a.agente === activeAgent).resultado) ? audits.find(a => a.agente === activeAgent).resultado.map((step, idx) => (
                      <div key={idx} className="flex items-start gap-4 p-6 rounded-3xl border border-slate-50 bg-white group">
                        <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center font-black text-xs text-slate-400">{idx + 1}</div>
                        <div>
                          <h4 className="font-black text-slate-800 mb-1">{step.task}</h4>
                          <p className="text-sm text-slate-500 font-medium leading-relaxed">{step.reason}</p>
                        </div>
                      </div>
                    )) : <p className="text-slate-600">{audits.find(a => a.agente === activeAgent).resultado}</p>}
                  </div>
                ) : <div className="text-center py-10 text-slate-400 font-bold">Haz clic en generar para activar este módulo.</div>}
              </div>
            </div>
          )}
        </>
      )}

      {activeSubTab === 'proyecto' && (
        <div className="space-y-6">
          <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-6">Herramientas de Verdad</h3>
          {[
            { name: 'PageSpeed Insights', sub: 'Velocidad & Core Web Vitals', icon: Zap },
            { name: 'Schema Validator', sub: 'Datos Estructurados', icon: ShieldCheck },
            { name: 'Rich Results Test', sub: 'Resultados Enriquecidos', icon: Eye },
          ].map((tool, i) => (
            <div key={i} className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm flex items-center justify-between group hover:border-sky-200 transition-all">
              <div className="flex items-center gap-6">
                <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center group-hover:bg-sky-50 transition-colors">
                  <tool.icon className="w-7 h-7 text-slate-400 group-hover:text-sky-600" />
                </div>
                <div>
                  <h4 className="font-black text-lg text-slate-900">{tool.name}</h4>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{tool.sub}</p>
                </div>
              </div>
              <span className="bg-rose-50 text-rose-600 text-[9px] font-black uppercase tracking-widest px-4 py-2 rounded-full border border-rose-100">Requiere Web</span>
            </div>
          ))}
        </div>
      )}

      {activeSubTab === 'competencia' && (
        <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm p-8 space-y-8">
          <div>
            <h3 className="text-xl font-black text-slate-900 tracking-tight">Competidores (GPS 5km)</h3>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Análisis de cercanía y relevancia local</p>
          </div>
          
          <div className="space-y-3">
            {lead.raw?.competitors_list && lead.raw.competitors_list.length > 0 ? (
              lead.raw.competitors_list.map((comp, i) => (
                <div key={i} className="p-6 rounded-3xl border border-slate-50 bg-slate-50/30 flex items-center justify-between group hover:bg-white hover:border-sky-100 transition-all">
                  <span className="font-bold text-slate-700">{comp.name || comp.title || comp}</span>
                  <span className="text-xs font-black text-amber-600 bg-amber-50 px-3 py-1 rounded-full border border-amber-100">{comp.rating || 'N/A'} ★</span>
                </div>
              ))
            ) : (
              <div className="p-12 text-center text-slate-400 italic text-sm font-medium border-2 border-dashed border-slate-100 rounded-[32px]">
                No hay datos de competencia directa para este lead.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SEOAuditTab;