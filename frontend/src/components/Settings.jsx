import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Settings = ({ config, onSave }) => {
  const [formData, setFormData] = useState(config || {});

  useEffect(() => {
    if (config) setFormData(config);
  }, [config]);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave('global', formData);
  };

  return (
    <div className="max-w-4xl mx-auto w-full space-y-8 p-8">
      <h2 className="text-3xl font-black text-slate-900 mb-8 tracking-tight">Configuración Global</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm space-y-8">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nombre del Sistema</label>
              <input 
                name="nombre_sistema"
                value={formData.nombre_sistema || ''} 
                onChange={handleChange}
                className="w-full p-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-700 focus:ring-2 focus:ring-sky-500 transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Símbolo Moneda</label>
              <input 
                name="moneda_simbolo"
                value={formData.moneda_simbolo || ''} 
                onChange={handleChange}
                className="w-full p-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-700"
              />
            </div>
          </div>

          <div className="border-t border-slate-100 pt-8">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-6">Motor de Precios</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Precio Base 100 (Créditos)</label>
                <input 
                  type="number"
                  name="precio_base_100"
                  value={formData.precio_base_100 || 0} 
                  onChange={handleChange}
                  className="w-full p-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-700"
                />
                <p className="text-[9px] text-slate-400 font-medium italic">Créditos que cuesta un lead con score 100.</p>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Valor Punto (Dinero Real)</label>
                <input 
                  type="number"
                  name="valor_punto_dinero"
                  step="0.01"
                  value={formData.valor_punto_dinero || 0} 
                  onChange={handleChange}
                  className="w-full p-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-700"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-8">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-6">Límites de Venta</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Compra Mínima (Puntos)</label>
                <input 
                  type="number"
                  name="compra_minima_puntos"
                  value={formData.compra_minima_puntos || 0} 
                  onChange={handleChange}
                  className="w-full p-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-700"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Máximo Mensual / Cliente</label>
                <input 
                  type="number"
                  name="compra_maxima_mensual_puntos"
                  value={formData.compra_maxima_mensual_puntos || 0} 
                  onChange={handleChange}
                  className="w-full p-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-700"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-8 space-y-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">Interfaz y Visualización</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Leads por Página</label>
                <input 
                  type="number" 
                  name="leads_por_pagina"
                  className="w-full bg-slate-50 border-none p-4 rounded-2xl font-bold"
                  value={formData.leads_por_pagina || 20}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-slate-900 text-white py-5 rounded-3xl font-black uppercase tracking-widest text-xs hover:bg-sky-600 transition-all shadow-lg hover:shadow-sky-200"
          >
            Guardar Cambios
          </button>
        </div>
      </form>
    </div>
  );
};

export default Settings;
