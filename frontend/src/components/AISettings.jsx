import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Settings, Brain, AlertTriangle, Save, Plus } from 'lucide-react';
import { decryptPayload } from '../utils/crypto';

const API_BASE = 'http://localhost:5000/api';

const AISettings = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [prompts, setPrompts] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPrompts();
  }, []);

  const fetchPrompts = async () => {
    try {
      const res = await axios.get(`${API_BASE}/plugins/seo/prompts`);
      const decrypted = decryptPayload(res.data.payload);
      setPrompts(decrypted || {});
    } catch (err) {
      console.error("Error al cargar prompts", err);
    }
  };

  const handleSavePrompt = async (agente, text) => {
    // Aquí iría el POST para guardar cada prompt individualmente
    alert(`Prompt para ${agente} actualizado (Simulado)`);
  };

  return (
    <div className="max-w-4xl mx-auto w-full p-8 space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Ajustes</h2>
      </div>

      <div className="bg-white rounded-[40px] border border-slate-100 shadow-xl overflow-hidden flex min-h-[600px]">
        {/* SIDEBAR AJUSTES */}
        <aside className="w-64 bg-slate-50 border-r border-slate-100 p-6 flex flex-col gap-2">
          <button 
            onClick={() => setActiveTab('general')}
            className={`flex items-center gap-3 p-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'general' ? 'bg-sky-100 text-sky-600' : 'text-slate-400 hover:bg-white hover:text-slate-600'}`}
          >
            <Settings className="w-4 h-4" /> General
          </button>
          <button 
            onClick={() => setActiveTab('prompts')}
            className={`flex items-center gap-3 p-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'prompts' ? 'bg-sky-100 text-sky-600' : 'text-slate-400 hover:bg-white hover:text-slate-600'}`}
          >
            <Brain className="w-4 h-4" /> Prompts de Agentes
          </button>
          <button 
            onClick={() => setActiveTab('danger')}
            className={`flex items-center gap-3 p-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'danger' ? 'bg-rose-50 text-rose-600' : 'text-slate-400 hover:bg-white hover:text-slate-600'}`}
          >
            <AlertTriangle className="w-4 h-4" /> Zona Peligrosa
          </button>
        </aside>

        {/* CONTENIDO AJUSTES */}
        <main className="flex-1 p-10 overflow-y-auto">
          {activeTab === 'general' && (
            <div className="space-y-8">
              <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Proveedor de IA</h3>
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                   <input type="radio" checked readOnly className="w-5 h-5 accent-sky-600" />
                   <span className="font-bold text-slate-700">Google Gemini (Oficial)</span>
                </div>
                <div className="p-8 bg-slate-50 rounded-[32px] border border-slate-100 space-y-4">
                   <p className="text-[10px] font-black text-slate-400 uppercase">Google Gemini API Key</p>
                   <input type="password" value="************************" readOnly className="w-full bg-white border border-slate-200 p-4 rounded-2xl text-sm" />
                   <p className="text-[10px] text-slate-400 italic">Utiliza la clave interna de la aplicación o provee una personalizada.</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'prompts' && (
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Configuración de Agentes</h3>
                <button className="text-sky-600 text-[10px] font-black uppercase flex items-center gap-2 hover:underline">
                   <Plus className="w-3 h-3" /> Nuevo Agente
                </button>
              </div>
              
              <div className="space-y-10">
                {Object.entries(prompts).map(([agente, prompt]) => (
                  <div key={agente} className="space-y-3">
                    <div className="flex justify-between items-center">
                      <p className="font-black text-slate-800 capitalize">{agente}</p>
                      <button onClick={() => handleSavePrompt(agente, prompt)} className="p-2 text-slate-300 hover:text-sky-600 transition-colors">
                        <Save className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="relative group">
                      <textarea 
                        className="w-full bg-slate-50 border border-slate-100 p-6 rounded-3xl text-sm font-medium leading-relaxed min-h-[120px] focus:ring-2 focus:ring-sky-500 outline-none transition-all"
                        value={prompt}
                        onChange={(e) => setPrompts({...prompts, [agente]: e.target.value})}
                      />
                      <div className="absolute bottom-4 right-6 flex gap-2">
                         <span className="text-[9px] font-black bg-white text-slate-400 px-2 py-1 rounded-lg border border-slate-100">{"{{NAME}}"}</span>
                         <span className="text-[9px] font-black bg-white text-slate-400 px-2 py-1 rounded-lg border border-slate-100">{"{{CONTEXT}}"}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'danger' && (
            <div className="space-y-8 py-20 text-center">
               <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mx-auto text-rose-600 mb-6">
                  <AlertTriangle className="w-10 h-10" />
               </div>
               <h3 className="text-2xl font-black text-slate-900">Borrado de Datos</h3>
               <p className="text-slate-500 text-sm max-w-xs mx-auto font-medium">Esta acción eliminará todas las auditorías y restaurará los prompts originales de la Agencia.</p>
               <button className="bg-rose-600 text-white px-10 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-rose-700 shadow-xl shadow-rose-100 mt-8">Restaurar Todo</button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AISettings;
