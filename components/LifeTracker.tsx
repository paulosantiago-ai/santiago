
import React, { useState, useEffect } from 'react';
import { LifeMetrics } from '../types';

interface LifeTrackerProps {
  metrics: LifeMetrics;
  setMetrics: React.Dispatch<React.SetStateAction<LifeMetrics>>;
}

type TrackerTab = 'ciclos' | 'digestao' | 'farmacia' | 'flow';

const LifeTracker: React.FC<LifeTrackerProps> = ({ metrics, setMetrics }) => {
  const [activeTab, setActiveTab] = useState<TrackerTab>('flow');

  useEffect(() => {
    if ((window as any).mermaid) {
      (window as any).mermaid.contentLoaded();
    }
  }, [activeTab]);

  const updateMetric = (key: keyof LifeMetrics, value: any) => {
    setMetrics(prev => ({ ...prev, [key]: value }));
  };

  const toggleMed = (med: keyof LifeMetrics['medsLog']) => {
    setMetrics(prev => ({
      ...prev,
      medsLog: { ...prev.medsLog, [med]: !prev.medsLog[med] }
    }));
  };

  const energyFlowChart = `
    flowchart LR
      SLEEP["Sono/Ciclo"] --> ENERGY{"Energia Central"}
      DIET["Bio-Flow/Vesícula"] --> ENERGY
      MEDS["Apoio Químico"] --> ENERGY
      ENERGY --> STRATEGY["Decisões Estratégicas"]
      ENERGY --> LEGACY["Legado/Filhas"]
      
      style ENERGY fill:#065f46,stroke:#10b981,color:#fff
      style SLEEP fill:#1e3a8a,stroke:#3b82f6,color:#fff
      style DIET fill:#431407,stroke:#f97316,color:#fff
  `;

  const tabConfigs = {
    flow: { icon: 'fa-gauge-high', label: 'Status', activeClass: 'bg-emerald-600/10 text-emerald-400' },
    ciclos: { icon: 'fa-arrows-spin', label: 'Ciclos', activeClass: 'bg-indigo-600/10 text-indigo-400' },
    digestao: { icon: 'fa-bolt-lightning', label: 'Bio-Flow', activeClass: 'bg-orange-600/10 text-orange-400' },
    farmacia: { icon: 'fa-pills', label: 'Meds', activeClass: 'bg-cyan-600/10 text-cyan-400' }
  };

  const hardwareIntegrity = [
    { label: 'Sono', value: (metrics.sleepHours / 8) * 100, color: 'blue' },
    { label: 'Hidratação', value: (metrics.hydrationLevel / 5) * 100, color: 'cyan' },
    { label: 'Dieta', value: metrics.lowFatDiet ? 100 : 20, color: 'emerald' },
  ];

  return (
    <div className="space-y-4 md:space-y-8 animate-fadeIn pb-24">
      {/* Header Gestor de Energia */}
      <div className="bg-slate-900/80 p-6 rounded-[2.5rem] border border-emerald-500/20 shadow-2xl">
        <div className="flex items-center gap-4 mb-8">
           <div className="w-14 h-14 rounded-2xl bg-emerald-600/20 flex items-center justify-center text-emerald-400 border border-emerald-500/30">
              <i className="fas fa-battery-three-quarters text-2xl"></i>
           </div>
           <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Gestor de Energia</h2>
              <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest italic">Hardware Architecture V2.8</p>
           </div>
        </div>

        <div className="flex bg-slate-950 p-1 rounded-xl border border-white/5 overflow-x-auto no-scrollbar mb-2">
          {(Object.entries(tabConfigs) as [TrackerTab, typeof tabConfigs['flow']][]).map(([id, config]) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex-1 flex flex-col items-center justify-center gap-1 py-3 px-4 rounded-lg transition-all min-w-[80px] ${
                activeTab === id 
                  ? `${config.activeClass} font-bold ring-1 ring-white/10` 
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <i className={`fas ${config.icon} text-xs`}></i>
              <span className="text-[8px] uppercase tracking-widest">{config.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-slate-900/40 p-5 md:p-8 rounded-[2rem] border border-white/5 shadow-2xl">
        
        {activeTab === 'flow' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="bg-slate-950 p-6 rounded-3xl border border-white/5">
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6 px-1 flex items-center gap-2">
                <i className="fas fa-microchip text-emerald-500"></i> Integridade do Hardware
              </h3>
              <div className="space-y-5">
                {hardwareIntegrity.map(h => (
                  <div key={h.label} className="space-y-2">
                    <div className="flex justify-between text-[10px] font-mono">
                      <span className="text-slate-400 uppercase">{h.label}</span>
                      <span className={`text-${h.color}-400`}>{Math.round(h.value)}%</span>
                    </div>
                    <div className="h-1 bg-slate-900 rounded-full overflow-hidden">
                      <div 
                        className={`h-full bg-${h.color}-500 transition-all duration-1000`}
                        style={{ width: `${h.value}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded-3xl border border-white/5 overflow-x-auto">
               <div className="mermaid flex justify-center min-w-[300px]">
                 {energyFlowChart}
               </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
               <div className="bg-slate-950 p-5 rounded-2xl border border-white/5">
                  <span className="text-[9px] font-black text-slate-500 uppercase block mb-1">Nível de Energia</span>
                  <div className="text-2xl font-mono font-bold text-emerald-500">{metrics.energy}/10</div>
               </div>
               <div className="bg-slate-950 p-5 rounded-2xl border border-white/5">
                  <span className="text-[9px] font-black text-slate-500 uppercase block mb-1">Status Biliar</span>
                  <div className={`text-sm font-bold ${metrics.lowFatDiet ? 'text-emerald-400' : 'text-red-500'}`}>
                    {metrics.lowFatDiet ? 'NOMINAL' : 'OVERLOAD'}
                  </div>
               </div>
            </div>
          </div>
        )}

        {activeTab === 'ciclos' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="flex items-center gap-3">
               <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                  <i className="fas fa-clock text-xs"></i>
               </div>
               <h3 className="text-sm font-bold text-slate-100 uppercase tracking-widest">Sincronização Circadiana</h3>
            </div>
            
            <div className="grid grid-cols-1 gap-4">
               <div className="bg-slate-950 p-6 rounded-2xl border border-indigo-500/10">
                  <div className="flex justify-between items-center mb-6">
                     <div>
                        <span className="text-[10px] font-black uppercase text-indigo-400 tracking-widest block mb-1">Shutdown Phase</span>
                        <span className="text-[8px] text-slate-600 font-mono">IDEAL: 22:00</span>
                     </div>
                     <button onClick={() => updateMetric('alarmEnabled', !metrics.alarmEnabled)} className={`w-12 h-6 rounded-full relative transition-all shadow-inner ${metrics.alarmEnabled ? 'bg-indigo-600' : 'bg-slate-800'}`}>
                       <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-md ${metrics.alarmEnabled ? 'left-7' : 'left-1'}`}></div>
                     </button>
                  </div>
                  <input type="time" value={metrics.bedtimeHour} onChange={(e) => updateMetric('bedtimeHour', e.target.value)} className="bg-slate-900 border border-white/5 rounded-xl p-4 text-indigo-400 font-mono text-2xl w-full text-center focus:ring-1 focus:ring-indigo-500 outline-none" />
               </div>

               <div className="bg-slate-950 p-6 rounded-2xl border border-amber-500/10">
                  <div className="flex justify-between items-center mb-6">
                     <div>
                        <span className="text-[10px] font-black uppercase text-amber-500 tracking-widest block mb-1">Startup Phase</span>
                        <span className="text-[8px] text-slate-600 font-mono">IDEAL: 06:00</span>
                     </div>
                     <button onClick={() => updateMetric('wakeUpAlarmEnabled', !metrics.wakeUpAlarmEnabled)} className={`w-12 h-6 rounded-full relative transition-all shadow-inner ${metrics.wakeUpAlarmEnabled ? 'bg-amber-600' : 'bg-slate-800'}`}>
                       <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-md ${metrics.wakeUpAlarmEnabled ? 'left-7' : 'left-1'}`}></div>
                     </button>
                  </div>
                  <input type="time" value={metrics.wakeUpHour} onChange={(e) => updateMetric('wakeUpHour', e.target.value)} className="bg-slate-900 border border-white/5 rounded-xl p-4 text-amber-500 font-mono text-2xl w-full text-center focus:ring-1 focus:ring-amber-500 outline-none" />
               </div>
            </div>
          </div>
        )}

        {activeTab === 'digestao' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="flex items-center gap-3">
               <div className="w-8 h-8 rounded-lg bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <i className="fas fa-droplet text-xs"></i>
               </div>
               <h3 className="text-sm font-bold text-slate-100 uppercase tracking-widest">Bio-Hardware (Pós-Vesícula)</h3>
            </div>

            <div className="space-y-6">
              <div className={`p-5 rounded-2xl border transition-all ${
                metrics.lowFatDiet 
                ? 'bg-emerald-500/5 border-emerald-500/20' 
                : 'bg-red-500/10 border-red-500/30 animate-pulse'
              }`}>
                 <div className="flex gap-4 items-start">
                    <i className={`fas ${metrics.lowFatDiet ? 'fa-circle-check text-emerald-500' : 'fa-triangle-exclamation text-red-500'} mt-1 text-lg`}></i>
                    <div className="space-y-1">
                       <p className={`text-[10px] font-black uppercase tracking-widest ${metrics.lowFatDiet ? 'text-emerald-400' : 'text-red-400'}`}>
                         Integridade do Sistema: {metrics.lowFatDiet ? 'NOMINAL' : 'ERRO DE CARGA LIPÍDICA'}
                       </p>
                       <p className="text-[11px] text-slate-400 leading-relaxed">
                         {metrics.lowFatDiet 
                           ? "Carga biliar em fluxo contínuo. Digestão otimizada para o novo bio-hardware." 
                           : "ALERTA: Ausência de vesícula biliar detectada. Consumo de gordura causará falha biliar."}
                       </p>
                    </div>
                 </div>
              </div>

              <button 
                onClick={() => updateMetric('lowFatDiet', !metrics.lowFatDiet)}
                className={`w-full flex items-center justify-between p-6 rounded-2xl border transition-all active:scale-[0.98] ${
                  metrics.lowFatDiet 
                  ? 'bg-emerald-600/10 border-emerald-500/40 text-emerald-400' 
                  : 'bg-slate-950 border-red-500/20 text-red-500'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${metrics.lowFatDiet ? 'bg-emerald-500/20 border-emerald-500/30' : 'bg-red-500/20 border-red-500/30'}`}>
                    <i className={`fas ${metrics.lowFatDiet ? 'fa-shield-heart' : 'fa-warning'}`}></i>
                  </div>
                  <div className="text-left">
                    <span className="text-[10px] font-black uppercase tracking-widest block">Restrição Lipídica Ativa</span>
                    <span className="text-[8px] opacity-60 font-mono uppercase italic">Foco em Proteína Magra</span>
                  </div>
                </div>
                <div className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${metrics.lowFatDiet ? 'bg-emerald-500 border-emerald-400 text-white' : 'bg-slate-900 border-slate-700 text-slate-700'}`}>
                  <i className="fas fa-check text-xs"></i>
                </div>
              </button>

              <div className="bg-slate-950 p-6 rounded-[2rem] border border-white/5">
                <div className="flex justify-between items-center mb-5">
                   <span className="text-[9px] font-black uppercase text-slate-500 tracking-[0.2em]">Sensor de Trânsito (Flow Control)</span>
                </div>
                <div className="grid grid-cols-3 gap-3">
                   {[0,1,2].map(v => (
                     <button key={v} onClick={() => updateMetric('digestiveFlow', v)} className={`py-4 rounded-2xl border text-[9px] font-black transition-all active:scale-95 flex flex-col items-center gap-1 ${
                       metrics.digestiveFlow === v 
                       ? 'bg-emerald-600/20 border-emerald-500 text-emerald-400 shadow-lg shadow-emerald-900/20' 
                       : 'bg-slate-900 border-slate-800 text-slate-700'
                     }`}>
                       <i className={`fas ${v === 0 ? 'fa-hourglass-start' : v === 1 ? 'fa-check' : 'fa-bolt'}`}></i>
                       {v === 0 ? 'LENTO' : v === 1 ? 'NOMINAL' : 'ACELERADO'}
                     </button>
                   ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'farmacia' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="flex items-center gap-3">
               <div className="w-8 h-8 rounded-lg bg-cyan-600/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                  <i className="fas fa-capsules text-xs"></i>
               </div>
               <h3 className="text-sm font-bold text-slate-100 uppercase tracking-widest">Controle de Aditivos (Meds)</h3>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {(['rivotril', 'donaren', 'melatonin'] as const).map(med => (
                <button key={med} onClick={() => toggleMed(med)} className={`flex items-center justify-between p-5 rounded-2xl border transition-all active:scale-[0.98] ${
                  metrics.medsLog[med] 
                  ? 'bg-cyan-600/10 border-cyan-500/40 text-cyan-400' 
                  : 'bg-slate-950 border-slate-800 text-slate-700 opacity-50'
                }`}>
                  <div className="flex items-center gap-3">
                    <i className="fas fa-pills text-lg"></i>
                    <span className="text-xs font-black uppercase tracking-widest">{med}</span>
                  </div>
                  <i className={`fas ${metrics.medsLog[med] ? 'fa-check-circle' : 'fa-circle'} text-lg`}></i>
                </button>
              ))}
              
              <div className="pt-4 border-t border-white/5 mt-4">
                <button 
                  onClick={() => updateMetric('postOpMeds', !metrics.postOpMeds)}
                  className={`w-full p-6 rounded-2xl border flex items-center justify-between transition-all active:scale-[0.98] ${
                    metrics.postOpMeds 
                    ? 'bg-amber-600/10 border-amber-500/40 text-amber-400' 
                    : 'bg-slate-950 border-slate-800 text-slate-700 opacity-50'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-900 border border-white/5 flex items-center justify-center">
                       <i className="fas fa-mortar-pestle text-xl"></i>
                    </div>
                    <div className="text-left">
                       <span className="text-[10px] font-black uppercase tracking-widest block">Buffer de Fibra (Pozinho)</span>
                       <span className="text-[8px] font-mono opacity-60 uppercase">Essencial 2 meses Post-Op</span>
                    </div>
                  </div>
                  <div className={`w-6 h-6 rounded-lg border flex items-center justify-center ${metrics.postOpMeds ? 'bg-amber-500 text-white' : 'border-white/5'}`}>
                     {metrics.postOpMeds && <i className="fas fa-check text-xs"></i>}
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LifeTracker;
