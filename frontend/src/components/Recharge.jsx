import React, { useState } from 'react';
import { Wallet, Info, ArrowRight, CheckCircle } from 'lucide-react';

const Recharge = ({ globalConfig, onBack }) => {
  const [points, setPoints] = useState(globalConfig?.compra_minima_puntos || 10);
  const [step, setStep] = useState('calculate'); // 'calculate', 'instructions'

  const pointValue = globalConfig?.valor_punto_dinero || 1.0;
  const currency = globalConfig?.moneda_simbolo || '🪙';
  const totalMoney = (points * pointValue).toFixed(2);

  const handleNext = () => {
    if (points < globalConfig.compra_minima_puntos) {
      alert(`La compra mínima es de ${globalConfig.compra_minima_puntos} puntos.`);
      return;
    }
    setStep('instructions');
  };

  if (step === 'instructions') {
    return (
      <div className="max-w-2xl mx-auto w-full p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4">
        <div className="bg-white p-12 rounded-[40px] border border-slate-200 shadow-2xl text-center">
          <div className="w-20 h-20 bg-emerald-500 rounded-3xl flex items-center justify-center text-white mx-auto mb-8 shadow-lg shadow-emerald-100">
            <CheckCircle className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-black text-slate-900 mb-4">Instrucciones de Pago</h2>
          <p className="text-slate-500 mb-8 font-medium">Has solicitado la compra de <span className="text-sky-600 font-bold">{points} puntos</span>.</p>
          
          <div className="bg-slate-50 p-8 rounded-3xl text-left space-y-6 border border-slate-100 mb-8">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Paso 1: Transferencia</p>
              <p className="text-sm font-bold text-slate-700">Realice el pago de <span className="text-lg text-slate-900">${totalMoney}</span> a la siguiente cuenta:</p>
              <div className="mt-4 p-4 bg-white rounded-2xl border border-slate-200 font-mono text-xs text-slate-600">
                BANCO: Ecosistema Bank<br/>
                IBAN: ES00 0000 0000 0000 0000<br/>
                CONCEPTO: RECARGA-{Math.random().toString(36).substring(7).toUpperCase()}
              </div>
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Paso 2: Confirmación</p>
              <p className="text-sm font-medium text-slate-600 leading-relaxed">
                Envíe el comprobante de pago vía WhatsApp o Email a soporte. Una vez verificado, sus créditos se activarán en menos de 2 horas.
              </p>
            </div>
          </div>

          <button 
            onClick={onBack}
            className="w-full bg-slate-900 text-white py-5 rounded-3xl font-black uppercase tracking-widest text-xs"
          >
            Entendido, Volver
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto w-full p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Recargar Créditos</h2>
        <button onClick={onBack} className="text-xs font-black uppercase text-slate-400 hover:text-slate-600 transition-colors">Cancelar</button>
      </div>

      <div className="bg-white p-10 rounded-[40px] border border-slate-200 shadow-sm space-y-10">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-sky-50 rounded-2xl flex items-center justify-center text-sky-600 shrink-0">
            <Wallet className="w-8 h-8" />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Tu Saldo Actual</p>
            <p className="text-2xl font-black text-slate-900">{globalConfig?.user_credits || 0} {currency}</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">¿Cuántos puntos deseas?</label>
            <div className="relative">
              <input 
                type="number"
                value={points}
                onChange={(e) => setPoints(parseInt(e.target.value) || 0)}
                className="w-full p-6 bg-slate-50 border-none rounded-3xl font-black text-3xl text-slate-900 focus:ring-4 focus:ring-sky-100 transition-all text-center"
              />
              <div className="absolute right-6 top-1/2 -translate-y-1/2 text-2xl">{currency}</div>
            </div>
            <div className="flex justify-between px-2">
              <span className="text-[9px] font-bold text-slate-400 uppercase">Min: {globalConfig?.compra_minima_puntos}</span>
              <span className="text-[9px] font-bold text-slate-400 uppercase">Max: {globalConfig?.compra_maxima_mensual_puntos} / mes</span>
            </div>
          </div>

          <div className="bg-sky-600 p-8 rounded-3xl text-white flex items-center justify-between shadow-xl shadow-sky-100">
            <div>
              <p className="text-[10px] font-black opacity-60 uppercase tracking-widest mb-1">Total a pagar</p>
              <p className="text-4xl font-black">${totalMoney}</p>
            </div>
            <div className="text-right">
              <p className="text-[9px] font-black opacity-60 uppercase">Tasa de cambio</p>
              <p className="font-bold">1 {currency} = ${pointValue}</p>
            </div>
          </div>
        </div>

        <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100 flex gap-4">
          <Info className="w-5 h-5 text-amber-600 shrink-0" />
          <p className="text-xs text-amber-800 font-medium leading-relaxed">
            Esta es una versión preliminar (PMV). Al hacer clic en continuar, se le mostrarán los datos bancarios para realizar el pago manual.
          </p>
        </div>

        <button 
          onClick={handleNext}
          className="w-full bg-slate-900 text-white py-6 rounded-3xl font-black uppercase tracking-widest text-sm hover:bg-sky-600 transition-all shadow-xl hover:shadow-sky-200 flex items-center justify-center gap-3"
        >
          Continuar al Pago <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default Recharge;
