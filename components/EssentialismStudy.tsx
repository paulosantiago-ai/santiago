
import React, { useState, useEffect } from 'react';
import { ESSENTIALISM_10_DAYS } from '../data/essentialism';
import { DailyEssentialismSummary } from '../types';

const EssentialismStudy: React.FC = () => {
  const [currentDayIndex, setCurrentDayIndex] = useState(0);

  useEffect(() => {
    const dayOfMonth = new Date().getDate();
    const calculatedDay = (dayOfMonth - 1) % 10;
    setCurrentDayIndex(calculatedDay);
  }, []);

  const [selectedDay, setSelectedDay] = useState<DailyEssentialismSummary>(
    ESSENTIALISM_10_DAYS[currentDayIndex] || ESSENTIALISM_10_DAYS[0]
  );

  useEffect(() => {
    setSelectedDay(ESSENTIALISM_10_DAYS[currentDayIndex]);
  }, [currentDayIndex]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 animate-fadeIn pb-12 sm:pb-24">
      <div className="lg:col-span-1 bg-slate-950/50 rounded-2xl border border-slate-800 p-5 flex flex-col h-fit lg:sticky lg:top-4">
        <div className="mb-6">
           <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 px-1">Jornada de 10 Dias</h3>
           <div className="h-1 bg-slate-800 rounded-full mt-2 overflow-hidden">
              <div className="h-full bg-blue-500 transition-all duration-1000" style={{ width: `${((currentDayIndex + 1) / 10) * 100}%` }}></div>
           </div>
        </div>
        <div className="space-y-2 max-h-[300px] lg:max-h-none overflow-y-auto pr-2 no-scrollbar">
          {ESSENTIALISM_10_DAYS.map((item, idx) => (
            <button
              key={item.day}
              onClick={() => setSelectedDay(item)}
              className={`w-full text-left p-3 rounded-xl text-sm transition-all border ${
                selectedDay.day === item.day ? 'bg-blue-600/10 border-blue-500/50 text-blue-400' : 'bg-transparent border-transparent text-slate-500 hover:text-slate-300'
              } flex items-center gap-3`}
            >
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-mono border ${idx === currentDayIndex ? 'bg-blue-600 border-blue-600 text-white' : idx < currentDayIndex ? 'bg-slate-800 border-slate-700 text-slate-500' : 'border-slate-800'}`}>{item.day}</div>
              <span className="font-medium truncate">{item.title}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="lg:col-span-3 space-y-6">
        <div className="bg-slate-800 p-6 md:p-8 rounded-2xl border border-slate-700 shadow-xl relative overflow-hidden">
          <div className="flex justify-between items-start mb-8 border-b border-slate-700/50 pb-6">
            <div>
              <div className="flex items-center gap-2 text-blue-500 text-[10px] font-mono uppercase tracking-widest mb-2">
                <i className="fas fa-microchip"></i>
                <span>Módulo de Eficiência // Dia {selectedDay.day}</span>
              </div>
              <h2 className="text-2xl md:text-3xl font-light text-slate-100">{selectedDay.title}</h2>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
            <div className="md:col-span-3 space-y-8">
               <section>
                 <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2"><div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div> Resumo Executivo</h4>
                 <p className="text-base text-slate-300 leading-relaxed italic">"{selectedDay.essence}"</p>
               </section>
               <section className="bg-slate-900/50 p-5 rounded-xl border border-slate-700/50">
                 <h4 className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-3 flex items-center gap-2"><i className="fas fa-cogs"></i> Insight de Engenharia</h4>
                 <p className="text-xs text-slate-400 leading-relaxed font-mono">{selectedDay.engineeringInsight}</p>
               </section>
            </div>
            <div className="md:col-span-2 space-y-8">
               <section>
                 <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Protocolo de Ação</h4>
                 <ul className="space-y-3">
                   {selectedDay.actionPoints.map((point, i) => (
                     <li key={i} className="flex items-start gap-3 p-3 bg-slate-900/30 rounded-lg border border-slate-700/30">
                       <span className="text-blue-500 font-mono text-[10px] mt-0.5">{i+1}.</span>
                       <span className="text-[11px] text-slate-300 leading-normal">{point}</span>
                     </li>
                   ))}
                 </ul>
               </section>
            </div>
          </div>
        </div>

        {/* Bloco de CTA Otimizado para Mobile: Redução drástica de padding e arredondamento para evitar cortes */}
        <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-between items-center bg-slate-900/95 backdrop-blur-xl p-5 sm:p-10 rounded-3xl sm:rounded-[2.5rem] border border-blue-500/20 shadow-2xl relative z-10">
           <div className="text-[11px] sm:text-xs text-slate-400 text-center sm:text-left max-w-md leading-relaxed">
             Pronto para documentar a aplicação deste princípio na sua vida? O registro no Diário Narrativo é essencial para a reconstrução da sua história.
           </div>
           <button 
             onClick={() => { window.scrollTo(0,0); window.location.hash = 'narrative'; }} 
             className="w-full sm:w-auto px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl sm:rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl shadow-indigo-900/40 active:scale-95 shrink-0"
           >
             Registrar no Diário
           </button>
        </div>
      </div>
    </div>
  );
};

export default EssentialismStudy;
