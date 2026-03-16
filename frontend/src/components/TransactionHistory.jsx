import React from 'react';
import { ArrowUpRight, ArrowDownLeft, Calendar, Tag } from 'lucide-react';

const TransactionHistory = ({ transactions }) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">Libro Contable</h3>
        <span className="text-[10px] font-bold text-slate-400 uppercase">{transactions.length} Movimientos</span>
      </div>

      <div className="bg-white rounded-[40px] border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Fecha</th>
                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Concepto</th>
                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Tipo</th>
                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Monto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {transactions.length > 0 ? transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="p-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-slate-100 rounded-lg text-slate-400 group-hover:bg-white transition-colors">
                        <Calendar className="w-3 h-3" />
                      </div>
                      <span className="text-xs font-bold text-slate-600">{new Date(tx.fecha).toLocaleDateString()}</span>
                    </div>
                  </td>
                  <td className="p-6">
                    <p className="text-xs font-bold text-slate-900">{tx.detalle}</p>
                  </td>
                  <td className="p-6">
                    <span className="text-[9px] font-black uppercase tracking-widest px-2 py-1 bg-slate-100 text-slate-500 rounded-md border border-slate-200">
                      {tx.tipo}
                    </span>
                  </td>
                  <td className="p-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <span className={`text-sm font-black ${tx.monto > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {tx.monto > 0 ? '+' : ''}{tx.monto}
                      </span>
                      {tx.monto > 0 ? (
                        <ArrowUpRight className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <ArrowDownLeft className="w-3 h-3 text-rose-400" />
                      )}
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="4" className="p-20 text-center text-slate-400 italic text-sm font-medium">
                    No hay transacciones registradas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TransactionHistory;
