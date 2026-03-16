import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { LayoutDashboard, List, Settings as SettingsIcon, LogOut, Plus, Search, Filter, X, Globe, Lock, ArrowLeft, ArrowRight, LayoutGrid, Wallet, User as UserIcon, Zap, Activity, Bell, Check, Menu, FileText, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';
import { useAuth } from './context/AuthContext';
import ImportWizard from './components/ImportWizard';
import Dashboard from './components/Dashboard';
import Settings from './components/Settings';
import Recharge from './components/Recharge';
import TransactionHistory from './components/TransactionHistory';
import SEOAuditTab from './components/SEOAuditTab';
import SEOWorkspace from './components/SEOWorkspace';
import AISettings from './components/AISettings';
import { useTranslation } from 'react-i18next';
import { decryptPayload } from './utils/crypto';

const API_BASE = 'http://localhost:5000/api';

const ICON_MAP = {
  'Activity': Activity,
  'List': List,
  'Settings': SettingsIcon,
  'Globe': Globe,
  'Lock': Lock,
  'Zap': Zap,
  'LayoutDashboard': LayoutDashboard,
  'ChevronDown': ChevronDown,
  'ChevronUp': ChevronUp,
  'FileText': FileText
};

const App = () => {
  const { t } = useTranslation();
  const { logout, user, refreshUser } = useAuth();
  const [leads, setLeads] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [lead, setLead] = useState(null);
  const [view, setView] = useState('list'); 
  const [lastListView, setLastListView] = useState('list');
  const [search, setSearch] = useState('');
  const [showWizard, setShowWizard] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    minScore: 0,
    minRating: 0,
    minReviews: 0,
    hasWeb: false,
    hasPhone: false,
    category: '',
    city: ''
  });
  const [menuOpen, setMenuOpen] = useState(false); 
  const [globalConfig, setGlobalConfig] = useState(null);
  const [aiConfig, setAiConfig] = useState(null);
  const [plugins, setPlugins] = useState([]);
  const [activePlugins, setActivePlugins] = useState([]);
  const [activeTab, setActiveTab] = useState('details'); 
  const [transactions, setTransactions] = useState([]);
  const [newNote, setNewNote] = useState('');
  const [pluginMenus, setPluginMenus] = useState([]);
  const [openSubMenus, setOpenSubMenus] = useState({});
  const fileInputRef = useRef(null);

  const fetchNotifications = useCallback(async () => {
    try {
      await axios.get(`${API_BASE}/plugins/notificaciones`);
    } catch {
      // Silencioso por ahora si no hay estado donde guardarlo
    }
  }, []);

  const fetchTransactions = useCallback(async () => {
    try {
      const res = await axios.get(`${API_BASE}/plugins/billetera/historial`);
      setTransactions(res.data);
    } catch {
      setTransactions([]);
    }
  }, []);

  const fetchPluginMenus = useCallback(async () => {
    if (!user) return;
    try {
      const res = await axios.get(`${API_BASE}/plugins/menus`);
      setPluginMenus(res.data || []);
    } catch (err) {
      setPluginMenus([]);
    }
  }, [user]);

  const fetchPlugins = useCallback(async () => {
    try {
      const res = await axios.get(`${API_BASE}/plugins`);
      const allPlugins = res.data;
      setPlugins(allPlugins);
      setActivePlugins(allPlugins.filter(p => p.activo && (p.adquirido || user?.role === 'administrador')));
    } catch (err) {
      console.error('DEBUG: Error cargando plugins', err);
    }
  }, [user]);

  const togglePlugin = async (id) => {
    try {
      await axios.post(`${API_BASE}/plugins/toggle/${id}`);
      await Promise.all([fetchPlugins(), fetchPluginMenus()]);
      if (activeTab === `plugin_${id}`) setActiveTab('details');
    } catch {
      console.error('Error al actualizar plugin');
    }
  };

  const fetchSettings = useCallback(async () => {
    if (user?.role !== 'administrador') return;
    try {
      const [gRes, aRes] = await Promise.all([
        axios.get(`${API_BASE}/settings/global`),
        axios.get(`${API_BASE}/settings/ai`)
      ]);
      setGlobalConfig(gRes.data);
      setAiConfig(aRes.data);
    } catch (err) {
      console.error('Error cargando ajustes', err);
    }
  }, [user]);

  const saveSettings = async (type, data) => {
    try {
      await axios.post(`${API_BASE}/settings/${type}`, data);
      alert('Ajustes guardados correctamente');
      fetchSettings();
    } catch {
      alert('Error al guardar ajustes');
    }
  };

  const fetchLeads = useCallback(async () => {
    try {
      const params = {
        search,
        page: currentPage,
        per_page: globalConfig?.leads_por_pagina || 20,
        view: view === 'detail' ? lastListView : view,
        ...filters
      };
      const res = await axios.get(`${API_BASE}/leads`, { params });
      const decryptedData = decryptPayload(res.data.payload);
      setLeads(decryptedData || []);
      setTotalPages(res.data.total_pages || 1);
      setTotalCount(res.data.total_count || 0);
    } catch {
      setLeads([]);
    }
  }, [search, currentPage, filters, view, lastListView, globalConfig]);

  const fetchLeadDetail = async (id) => {
    try {
      setLastListView(view);
      const res = await axios.get(`${API_BASE}/leads/${id}`);
      const decryptedData = decryptPayload(res.data.payload);
      setLead(decryptedData);
      setView('detail');
      setActiveTab('details');
    } catch (err) {
      console.error("Error al cargar detalle", err);
    }
  };

  useEffect(() => {
    if (!user) return;
    fetchSettings();
    fetchPlugins();
    fetchPluginMenus();
    fetchNotifications();
    if (view === 'profile') fetchTransactions();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [user, view, fetchSettings, fetchPlugins, fetchPluginMenus, fetchNotifications, fetchTransactions]);

  const toggleSubMenu = (pluginId) => {
    setOpenSubMenus(prev => ({ ...prev, [pluginId]: !prev[pluginId] }));
  };

  useEffect(() => {
    if (!user) return;
    fetchLeads();
  }, [fetchLeads, user]);

  const handleImport = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      await axios.post(`${API_BASE}/import`, formData);
      await fetchLeads();
    } catch {
      alert('Error importando');
    }
  };

  const getLeadPrice = (lead) => {
    const score = lead.analysis?.score || 0;
    const base = globalConfig?.precio_base_100 || 10;
    const price = Math.round((score * base) / 100);
    return price < 1 ? 1 : price;
  };

  if (!user) return <div className="h-screen w-screen flex items-center justify-center bg-slate-50 font-black text-slate-400 uppercase tracking-widest animate-pulse">Cargando Ecosistema...</div>;

  const renderDynamicField = (key, val) => {
    const label = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    return (
      <div key={key} className="break-inside-avoid bg-slate-50 p-5 rounded-3xl border border-slate-100 hover:border-sky-200 transition-colors group mb-4">
        <p className="text-[9px] font-black text-slate-400 uppercase mb-2 tracking-widest group-hover:text-sky-500 transition-colors">{label}</p>
        {typeof val === 'boolean' ? (
          <span className={`text-[10px] font-black px-3 py-1 rounded-full ${val ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
            {val ? 'SÍ' : 'NO'}
          </span>
        ) : typeof val === 'object' ? (
          <div className="text-[10px] font-medium text-slate-500 bg-white p-3 rounded-xl border border-slate-200 max-h-40 overflow-y-auto mt-2">
            <pre className="whitespace-pre-wrap">{JSON.stringify(val, null, 2)}</pre>
          </div>
        ) : key.includes('enlace') || key.includes('link') || key.includes('url') || key.includes('website') || key.includes('sitio') ? (
          <a href={val.startsWith('http') ? val : `https://${val}`} target="_blank" rel="noreferrer" className="text-xs font-bold text-sky-600 hover:underline break-all">
            {val}
          </a>
        ) : (
          <p className="text-sm font-bold text-slate-700 leading-relaxed">{val}</p>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 overflow-hidden font-sans">
      <input type="file" ref={fileInputRef} onChange={handleImport} className="hidden" />

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-100 px-6 flex items-center justify-between shrink-0 z-20 shadow-sm">
          <div className="flex items-center gap-4 min-w-0">
            <button onClick={() => setMenuOpen(true)} className="p-1 rounded-lg text-slate-800 hover:bg-slate-50 transition-all shrink-0">
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-black text-slate-900 tracking-tight truncate">
              {view === 'list' ? t('menu.marketplace') : 
               view === 'vault' ? t('menu.vault') :
               view === 'marketplace' ? t('menu.extensions') :
               view === 'dashboard' ? t('menu.stats') :
               view === 'settings' ? t('menu.settings') : 
               view.startsWith('plugin_') ? 'Plugin' : t('menu.profile')}
            </h1>
          </div>
          
          <div className="flex items-center gap-4 shrink-0">
            <div onClick={() => setView('recharge')} className="text-[10px] font-black uppercase tracking-widest text-slate-400 hidden sm:block cursor-pointer hover:text-sky-600 transition-colors">
               <span className="text-sky-500 mr-1">{user?.credits || user?.creditos || 0}</span> {t('dashboard.credits_available', { count: '' }).replace('  ', ' ')}
            </div>
            <div onClick={() => setView('profile')} className="w-8 h-8 bg-slate-200 rounded-full overflow-hidden border border-white shadow-sm cursor-pointer shrink-0">
               <img src={`https://ui-avatars.com/api/?name=${user?.username || user?.nombre_usuario || 'U'}&background=random`} alt="Usuario" />
            </div>
          </div>
        </header>

        <div className="flex-1 flex overflow-hidden">
          {(view === 'list' || view === 'vault' || (view === 'detail' && lead === null)) && (
            <section className="flex flex-col w-full lg:w-[400px] border-r border-slate-100 bg-white shrink-0">
              <div className="p-4 border-b border-slate-100 flex flex-col gap-4 relative shrink-0">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    {view === 'vault' ? t('menu.vault') : t('menu.marketplace')} ({totalCount})
                  </span>
                  <div className="flex gap-2">
                    <button onClick={() => setShowFilters(!showFilters)} className={`p-1.5 rounded-lg transition-colors ${showFilters ? 'bg-sky-600 text-white' : 'hover:bg-slate-100 text-slate-400'}`}>
                      <Filter className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {view === 'vault' && (
                  <div className="flex gap-2">
                    <button className="flex-1 py-2 bg-slate-900 text-white rounded-xl text-[9px] font-black uppercase tracking-tighter hover:bg-slate-800 transition-all">Exportar CSV</button>
                    <button className="flex-1 py-2 bg-slate-900 text-white rounded-xl text-[9px] font-black uppercase tracking-tighter hover:bg-slate-800 transition-all">Excel</button>
                    <button className="flex-1 py-2 bg-slate-900 text-white rounded-xl text-[9px] font-black uppercase tracking-tighter hover:bg-slate-800 transition-all">JSON</button>
                  </div>
                )}
              </div>

              {showFilters && (
                <div className="p-4 bg-slate-50 border-b border-slate-100 space-y-3 animate-in slide-in-from-top-2">
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] font-black uppercase text-slate-400">Score Mínimo ({filters.minScore})</label>
                    <input type="range" min="0" max="100" value={filters.minScore} onChange={(e) => setFilters({...filters, minScore: parseInt(e.target.value)})} className="w-full accent-sky-600" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex flex-col gap-1">
                      <label className="text-[9px] font-black uppercase text-slate-400">{"Rating > " + filters.minRating}</label>
                      <input type="number" step="0.5" min="0" max="5" value={filters.minRating} onChange={(e) => setFilters({...filters, minRating: parseFloat(e.target.value)})} className="p-1.5 border border-slate-200 rounded-lg text-xs" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[9px] font-black uppercase text-slate-400">{"Reseñas > " + filters.minReviews}</label>
                      <input type="number" min="0" value={filters.minReviews} onChange={(e) => setFilters({...filters, minReviews: parseInt(e.target.value)})} className="p-1.5 border border-slate-200 rounded-lg text-xs" />
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={filters.hasWeb} onChange={(e) => setFilters({...filters, hasWeb: e.target.checked})} className="rounded text-sky-600" />
                      <span className="text-[10px] font-bold text-slate-600 uppercase">Tiene Web</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={filters.hasPhone} onChange={(e) => setFilters({...filters, hasPhone: e.target.checked})} className="rounded text-sky-600" />
                      <span className="text-[10px] font-bold text-slate-600 uppercase">Tiene Tel.</span>
                    </label>
                  </div>
                  <button onClick={() => {
                    setFilters({minScore: 0, minRating: 0, minReviews: 0, hasWeb: false, hasPhone: false, category: '', city: ''});
                    setSearch('');
                  }} className="w-full py-2 bg-slate-200 text-slate-600 rounded-lg text-[9px] font-black uppercase hover:bg-slate-300 transition-colors">
                    Limpiar Filtros
                  </button>
                </div>
              )}
              
              <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
                {leads.length > 0 ? leads.map((l) => (
                  <div key={l.id} onClick={() => fetchLeadDetail(l.id)} className={`p-5 cursor-pointer transition-all border-l-4 ${lead?.id === l.id ? 'bg-sky-50 border-sky-600' : 'hover:bg-slate-50 border-transparent'} ${!l.ya_comprado && user?.role !== 'administrador' ? 'opacity-70' : ''}`}>
                    <div className="flex justify-between items-start">
                      <h3 className="font-bold text-slate-900 mb-1">{l.name || l.nombre || 'Sin nombre'}</h3>
                      {!l.ya_comprado && user?.role !== 'administrador' && <Lock className="w-3 h-3 text-slate-300" />}
                    </div>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-[9px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-md font-black uppercase tracking-widest border border-slate-200">{l.ciudad || 'Mundial'}</span>
                    </div>
                  </div>
                )) : <div className="p-12 text-center text-slate-400 text-xs italic font-medium">No se encontraron leads.</div>}
              </div>

              {totalPages > 1 && (
                <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-white shrink-0">
                  <button disabled={currentPage === 1} onClick={() => setCurrentPage(prev => prev - 1)} className="p-2 rounded-xl bg-white border border-slate-200 text-slate-400 disabled:opacity-30 hover:text-sky-600 transition-all shadow-sm">
                    <ArrowRight className="w-4 h-4 rotate-180" />
                  </button>
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-tighter">Página {currentPage} de {totalPages}</span>
                  <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(prev => prev + 1)} className="p-2 rounded-xl bg-white border border-slate-200 text-slate-400 disabled:opacity-30 hover:text-sky-600 transition-all shadow-sm">
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </section>
          )}

          <section className={`${view === 'settings' ? 'flex' : 'hidden'} flex-1 flex-col bg-slate-50 overflow-y-auto`}>
             <Settings config={globalConfig} onSave={saveSettings} />
          </section>

          <section className={`${view.startsWith('plugin_seo_pro_') ? 'flex' : 'hidden'} flex-1 flex-col bg-slate-50 overflow-y-auto`}>
             <SEOWorkspace user={user} view={view} />
          </section>

          <section className={`${view === 'dashboard' ? 'flex' : 'hidden'} flex-1 flex-col bg-slate-50 overflow-y-auto`}>
             <Dashboard businesses={leads || []} activePlugins={activePlugins} />
          </section>

          <section className={`${view === 'marketplace' ? 'flex' : 'hidden'} flex-1 flex-col bg-slate-50 p-8 overflow-y-auto`}>
             <div className="max-w-5xl mx-auto w-full">
                <h2 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">{t('menu.extensions')}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                   {plugins.map(p => (
                     <div key={p.id} className={`bg-white p-8 rounded-[32px] border shadow-sm transition-all ${p.adquirido ? 'border-sky-100' : 'border-slate-200'}`}>
                        <div className="flex justify-between items-start mb-4">
                           <h3 className="text-lg font-black text-slate-900">{p.nombre}</h3>
                           <div className={`w-2 h-2 rounded-full ${p.activo ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                        </div>
                        <div className="flex flex-col gap-3">
                          {p.adquirido || user?.rol === 'administrador' ? (
                            <button 
                              onClick={() => togglePlugin(p.id)}
                              className={`w-full py-3 rounded-xl font-black uppercase text-[9px] transition-all ${
                                p.activo ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                              }`}
                            >
                              {p.activo ? 'Desactivar' : 'Activar'}
                            </button>
                          ) : (
                            <button onClick={async () => {
                                try {
                                  await axios.post(`${API_BASE}/plugins/adquirir/${p.id}`);
                                  await refreshUser(); await fetchPlugins();
                                  alert('¡Plugin adquirido!');
                                } catch (err) { alert('Error: ' + (err.response?.data?.error || 'Créditos insuficientes')); }
                              }} className="w-full py-3 rounded-xl font-black uppercase text-[9px] bg-slate-900 text-white hover:bg-slate-800 transition-all">Adquirir por {p.precio} Créditos</button>
                          )}
                        </div>
                     </div>
                   ))}
                </div>
             </div>
          </section>

          <section className={`${view === 'recharge' ? 'flex' : 'hidden'} flex-1 flex-col bg-slate-50 overflow-y-auto`}>
             <Recharge globalConfig={{...globalConfig, user_credits: user?.credits || user?.creditos || 0}} onBack={() => setView('dashboard')} />
          </section>

          <section className={`${view === 'profile' ? 'flex' : 'hidden'} flex-1 flex-col bg-slate-50 overflow-y-auto p-4 md:p-8`}>
             <div className="max-w-4xl mx-auto w-full space-y-8">
                <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm flex flex-col md:flex-row items-center gap-6">
                   <div className="w-24 h-24 bg-slate-100 rounded-full overflow-hidden border-4 border-white shadow-xl shrink-0">
                      <img src={`https://ui-avatars.com/api/?name=${user?.username || user?.nombre_usuario || 'U'}&background=random&size=128`} alt="Avatar" />
                   </div>
                   <div className="flex-1 text-center md:text-left">
                      <h2 className="text-3xl font-black text-slate-900 tracking-tight">{user?.username || user?.nombre_usuario}</h2>
                      <p className="text-slate-500 font-medium mb-4">{user?.email || 'Usuario de CRM Maps'}</p>
                      <div className="flex flex-wrap justify-center md:justify-start gap-2">
                         <span className="px-3 py-1 bg-sky-50 text-sky-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-sky-100">
                            {user?.rol || user?.role || 'Usuario'}
                         </span>
                         <span className="px-3 py-1 bg-amber-50 text-amber-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-amber-100">
                            {user?.credits || user?.creditos || 0} Créditos
                         </span>
                      </div>
                   </div>
                   <button onClick={logout} className="px-8 py-3 bg-rose-50 text-rose-600 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-rose-100 transition-all border border-rose-100">
                      Cerrar Sesión
                   </button>
                </div>

                <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm overflow-hidden">
                   <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                      <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Historial de Movimientos</h3>
                   </div>
                   <div className="p-2">
                      <TransactionHistory transactions={transactions} />
                   </div>
                </div>
             </div>
          </section>

          <section className={`${view === 'detail' && lead ? 'flex' : 'hidden'} lg:flex flex-1 flex-col bg-slate-50`}>
            {lead ? (
              <div className="flex-1 flex flex-col min-h-0 relative">
                <div className="p-8 bg-white border-b border-slate-200 shrink-0">
                  <div className="flex items-center gap-4">
                    <button onClick={() => setView(lastListView)} className="lg:hidden p-2 bg-slate-100 rounded-xl text-slate-500"><ArrowLeft className="w-5 h-5"/></button>
                    <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white font-black text-xl">
                      {(lead.name || lead.nombre || 'L').charAt(0)}
                    </div>
                    <div>
                      <h2 className="text-2xl font-black text-slate-900 tracking-tight">{lead.name || lead.nombre}</h2>
                      <p className="text-sm text-slate-500 font-medium">{lead.ciudad || 'Mundial'}</p>
                    </div>
                  </div>
                </div>

                <div className="p-8 overflow-y-auto space-y-6 flex-1">
                   {/* BLOQUEO DE SEGURIDAD */}
                   {!lead.ya_comprado && user?.role !== 'administrador' && (
                     <div className="absolute inset-0 z-50 backdrop-blur-md bg-slate-50/50 flex items-center justify-center p-8">
                        <div className="bg-white p-12 rounded-[40px] border border-slate-200 shadow-2xl text-center max-w-sm">
                           <div className="w-20 h-20 bg-slate-900 rounded-3xl flex items-center justify-center text-white mx-auto mb-6">
                              <Lock className="w-10 h-10" />
                           </div>
                           <h3 className="text-2xl font-black text-slate-900 mb-2">Lead Bloqueado</h3>
                           <p className="text-sm text-slate-500 mb-8">Este lead contiene datos sensibles. Desbloquéalo para ver más.</p>
                           <button onClick={async () => {
                              try {
                                await axios.post(`${API_BASE}/leads/comprar/${lead.id}`);
                                await refreshUser(); await fetchLeadDetail(lead.id); await fetchLeads();
                                alert('¡Lead desbloqueado!');
                              } catch (err) { alert('Error: ' + (err.response?.data?.error || 'Verifica créditos')); }
                            }} className="w-full bg-sky-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-xs">
                              Desbloquear Lead
                           </button>
                        </div>
                     </div>
                   )}

                   {/* RENDERIZADO DINÁMICO DE CAMPOS */}
                   <div className="max-w-5xl mx-auto">
                      <div className="columns-1 md:columns-2 lg:columns-3 gap-6">
                         {Object.entries(lead)
                           .filter(([key, val]) => val !== null && val !== '' && !['id', 'ya_comprado', 'es_admin', 'raw', 'datos_crudos'].includes(key))
                           .map(([key, val]) => renderDynamicField(key, val))
                         }
                      </div>
                   </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-slate-400 font-bold italic">Selecciona un lead para ver el expediente.</div>
            )}
          </section>
        </div>
      </main>

      {showWizard && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowWizard(false)} />
          <ImportWizard onComplete={fetchLeads} onCancel={() => setShowWizard(false)} />
        </div>
      )}

      {menuOpen && (
        <div className="fixed inset-0 z-[150]">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setMenuOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-slate-900 shadow-2xl flex flex-col p-6">
            <nav className="flex-1 flex flex-col gap-2 mt-12 overflow-y-auto no-scrollbar">
              <button onClick={() => { setView('dashboard'); setMenuOpen(false); }} className={`flex items-center gap-4 p-4 rounded-2xl ${view==='dashboard'?'bg-sky-600 text-white':'text-slate-400 hover:bg-slate-800'}`}>
                <LayoutDashboard className="w-5 h-5" /> <span className="text-sm font-bold">{t('menu.stats')}</span>
              </button>
              <button onClick={() => { setView('list'); setMenuOpen(false); }} className={`flex items-center gap-4 p-4 rounded-2xl ${view==='list'?'bg-sky-600 text-white':'text-slate-400 hover:bg-slate-800'}`}>
                <Globe className="w-5 h-5" /> <span className="text-sm font-bold">{t('menu.marketplace')}</span>
              </button>
              <button onClick={() => { setView('vault'); setMenuOpen(false); }} className={`flex items-center gap-4 p-4 rounded-2xl ${view==='vault'?'bg-sky-600 text-white':'text-slate-400 hover:bg-slate-800'}`}>
                <Lock className="w-5 h-5" /> <span className="text-sm font-bold">{t('menu.vault')}</span>
              </button>
              
              <div className="my-4 border-t border-slate-800" />
              
              {/* Inyección dinámica de menús de Plugins vía Hooks con Submenús */}
              {pluginMenus.map(menu => {
                const IconComponent = ICON_MAP[menu.icon] || Zap;
                const hasSubmenus = menu.sub_menus && menu.sub_menus.length > 0;
                const isOpen = openSubMenus[menu.plugin_id];

                return (
                  <div key={menu.plugin_id} className="flex flex-col">
                    <button 
                      onClick={() => {
                        if (hasSubmenus) {
                          toggleSubMenu(menu.plugin_id);
                        } else {
                          setView(menu.view);
                          setMenuOpen(false);
                        }
                      }} 
                      className={`flex items-center justify-between p-4 rounded-2xl transition-all ${view.startsWith(menu.view) ? 'bg-sky-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
                    >
                      <div className="flex items-center gap-4">
                        <IconComponent className="w-5 h-5" /> 
                        <span className="text-sm font-bold">{menu.label}</span>
                      </div>
                      {hasSubmenus && (isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />)}
                    </button>
                    
                    {hasSubmenus && isOpen && (
                      <div className="flex flex-col gap-1 ml-12 mt-1 mb-2 border-l border-slate-800 pl-4 animate-in slide-in-from-left-2">
                        {menu.sub_menus.map((sub, idx) => (
                          <button 
                            key={idx} 
                            onClick={() => { setView(sub.view); setMenuOpen(false); }}
                            className={`py-2 text-left text-xs font-bold transition-all ${view === sub.view ? 'text-sky-400' : 'text-slate-500 hover:text-slate-300'}`}
                          >
                            {sub.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="my-4 border-t border-slate-800" />

              <button onClick={() => { setView('marketplace'); setMenuOpen(false); }} className={`flex items-center gap-4 p-4 rounded-2xl ${view==='marketplace'?'bg-sky-600 text-white':'text-slate-400 hover:bg-slate-800'}`}>
                <Plus className="w-5 h-5" /> <span className="text-sm font-bold">{t('menu.extensions')}</span>
              </button>

              <div className="mt-auto flex flex-col gap-2 pt-4">
                <button onClick={() => { setView('settings'); setMenuOpen(false); }} className={`flex items-center gap-4 p-4 rounded-2xl ${view==='settings'?'bg-sky-600 text-white':'text-slate-400 hover:bg-slate-800'}`}>
                  <SettingsIcon className="w-5 h-5" /> <span className="text-sm font-bold">{t('menu.settings')}</span>
                </button>
                <button onClick={logout} className="flex items-center gap-4 p-4 rounded-2xl text-red-400 hover:bg-red-400/10 transition-all"><LogOut className="w-5 h-5" /> <span className="text-sm font-bold">Cerrar Sesión</span></button>
              </div>
            </nav>
          </aside>
        </div>
      )}
    </div>
  );
};

export default App;
