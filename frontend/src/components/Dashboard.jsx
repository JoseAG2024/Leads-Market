import React, { useState, useEffect } from 'react';
import { Activity, ShoppingCart, UserPlus, FileText, ArrowRight, Lightbulb } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';

const Dashboard = ({ businesses = [], activePlugins = [] }) => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [activities, setActivities] = useState([]);
  const [insights, setInsights] = useState([]);
  const [factoryStats, setFactoryStats] = useState({
    total_leads: 0,
    premium_leads: 0,
    crudos_leads: 0,
    plugins_activos: 0
  });
  const [personalStats, setPersonalStats] = useState({
    leads_comprados: 0,
    creditos_gastados: 0,
    creditos_recargados: 0,
    saldo_actual: 0
  });
  
  // Garantizar que leads sea siempre un array
  const leads = Array.isArray(businesses) ? businesses : [];
  const esAdmin = user?.role === 'administrador';
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [actRes, insRes, factoryRes] = await Promise.all([
          axios.get('http://localhost:5000/api/plugins/actividad'),
          axios.get('http://localhost:5000/api/dashboard/insights'),
          axios.get('http://localhost:5000/api/factory/stats')
        ]);
        setActivities(actRes.data || []);
        setInsights(insRes.data || []);
        setFactoryStats(factoryRes.data || {});

        if (!esAdmin) {
          const personalRes = await axios.get('http://localhost:5000/api/plugins/stats/me');
          setPersonalStats(personalRes.data);
        }
      } catch (err) {
        console.error('Error cargando datos del dashboard', err);
      }
    };
    fetchData();
  }, [esAdmin]);

  const stats = esAdmin ? [
    { label: t('dashboard.stats.total_leads'), val: leads.length, color: 'bg-white text-slate-900' },
    { label: t('dashboard.stats.premium'), val: factoryStats.premium_leads, color: 'bg-white text-slate-900' },
    { label: t('dashboard.stats.factory'), val: factoryStats.total_leads, color: 'bg-white text-slate-900' },
    { label: t('dashboard.stats.plugins'), val: factoryStats.plugins_activos, color: 'bg-white text-slate-900' },
  ] : [
    { label: t('dashboard.stats.purchased'), val: personalStats.leads_comprados, color: 'bg-white text-slate-900' },
    { label: t('dashboard.stats.spent'), val: personalStats.creditos_gastados, color: 'bg-white text-slate-900' },
    { label: t('dashboard.stats.recharged'), val: personalStats.creditos_recargados, color: 'bg-white text-slate-900' },
    { label: t('dashboard.stats.balance'), val: personalStats.saldo_actual, color: 'bg-sky-50 text-sky-900 border-sky-100' },
  ];

  const getIcon = (tipo) => {
    switch(tipo) {
      case 'COMPRA': return <ShoppingCart className="w-4 h-4 text-sky-600" />;
      case 'REGISTRO': return <UserPlus className="w-4 h-4 text-emerald-600" />;
      case 'NOTA': return <FileText className="w-4 h-4 text-amber-600" />;
      default: return <Activity className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {stats.map((s, i) => (
          <div key={i} className={`${s.color} p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm transition-all hover:shadow-md flex flex-col justify-between min-h-[120px]`}>
            <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 leading-tight">{s.label}</p>
            <p className="text-3xl md:text-4xl font-black tracking-tight">{s.val}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-[40px] border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between shrink-0">
            <h3 className="text-sm font-black uppercase tracking-widest text-slate-900 flex items-center gap-2">
              <Activity className="w-4 h-4 text-sky-600" /> {t('dashboard.activity.title')}
            </h3>
            <span className="text-[10px] font-bold text-slate-400 uppercase">{t('dashboard.activity.recent')}</span>
          </div>
          
          <div className="p-2 overflow-y-auto">
            {activities.length > 0 ? activities.map((a, i) => (
              <div key={a.id} className="flex items-center gap-4 p-4 hover:bg-slate-50 transition-all rounded-3xl group">
                <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center group-hover:scale-110 transition-transform shrink-0">
                  {getIcon(a.tipo)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs md:text-sm font-bold text-slate-800 truncate">{a.descripcion}</p>
                  <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">
                    {a.tipo} • {new Date(a.fecha).toLocaleString()}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-200 group-hover:text-sky-500 transition-colors shrink-0" />
              </div>
            )) : (
              <div className="p-12 text-center text-slate-400 italic text-sm font-medium">
                {t('dashboard.activity.empty')}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          {insights.length > 0 ? insights.map((ins, i) => (
            <div key={i} className="bg-slate-900 rounded-[40px] p-6 md:p-8 text-white relative overflow-hidden flex flex-col justify-between min-h-[280px]">
               <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                  <Lightbulb className="w-24 h-24 md:w-32 md:h-32" />
               </div>
               <div className="relative z-10">
                  <span className="text-[9px] md:text-[10px] font-black text-sky-400 uppercase tracking-[0.2em]">{t('dashboard.insights.label')}</span>
                  <h3 className="text-xl md:text-2xl font-black mt-4 leading-tight">{ins.mensaje}</h3>
               </div>
               <button className="relative z-10 w-full bg-white text-slate-900 py-3 md:py-4 rounded-2xl font-black uppercase tracking-widest text-[9px] md:text-[10px] mt-8 hover:bg-sky-400 transition-all">
                  {ins.accion || 'Ver más'}
               </button>
            </div>
          )) : (
            <div className="bg-sky-600 rounded-[40px] p-8 text-white text-center flex flex-col items-center justify-center min-h-[200px]">
               <Lightbulb className="w-12 h-12 mb-4 opacity-50" />
               <p className="font-bold">{t('dashboard.insights.empty')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;