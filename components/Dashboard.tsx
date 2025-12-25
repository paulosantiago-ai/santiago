
import React from 'react';
import { Project, LifeMetrics, JournalEntry, AppView } from '../types';

interface DashboardProps {
  metrics: LifeMetrics;
  projects: Project[];
  entries: JournalEntry[];
  onNavigate: (view: AppView) => void;
  onExport: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ metrics, projects, entries, onNavigate }) => {
  const latestReflection = entries.find(e => e.aiReflections)?.aiReflections;
  const activeProjects = projects.filter(p => p.status === 'active');

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Bio-Metrics Mobile View */}
      <section className="bg-slate-900/50 p-5 rounded-3xl border border-white/5">
        <div className="flex justify-between items-center mb-5">
           <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Sinais Vitais</h3>
           <div className="flex gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
              <div className="w-1.5 h-1.5 rounded-full bg-slate-800"></div>
              <div className="w-1.5 h-1.5 rounded-full bg-slate-800"></div>
           </div>
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          <MetricProgress label="Foco" value={metrics.energy} max={10} color="blue" />
          <MetricProgress label="H2O" value={metrics.hydrationLevel} max={5} color="cyan" />
        </div>
        
        <div className="grid grid-cols-4 gap-2 mt-4">
           <SmallIndicator active={metrics.postOpMeds} color="amber" label="FIB" />
           <SmallIndicator active={metrics.lowFatDiet} color="emerald" label="NUT" />
           <SmallIndicator active={metrics.medsLog.donaren} color="cyan" label="MED" />
           <SmallIndicator active={metrics.familyTime} color="rose" label="FAM" />
        </div>
      </section>

      {/* Strategic Actions - Now Full Width for Focus */}
      <div 
        onClick={() => onNavigate('focus')}
        className="bg-blue-600/10 border border-blue-500/20 p-6 rounded-[2rem] flex flex-col gap-1 active:scale-[0.98] transition-all"
      >
        <div className="flex justify-between items-start">
           <span className="text-[9px] font-black text-blue-500 uppercase tracking-widest">Iniciativas Ativas</span>
           <i className="fas fa-bullseye text-blue-500/50"></i>
        </div>
        <span className="text-3xl font-bold text-slate-100">{activeProjects.length}</span>
        <span className="text-[8px] font-mono text-blue-400 mt-2">SANTIAGO_CORE_THREADS // EXECUTION_READY</span>
      </div>

      {/* AI Insight Card - Mobile Optimized */}
      <section 
        onClick={() => onNavigate('mentor')}
        className="bg-indigo-600/10 border border-indigo-500/20 p-6 rounded-[2rem] active:scale-[0.98] transition-all relative overflow-hidden"
      >
        <div className="flex items-center gap-2 mb-3">
          <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></div>
          <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">IA Strategic Insight</h4>
        </div>
        <p className="text-xs text-slate-300 italic leading-relaxed line-clamp-3">
          {latestReflection ? `"${latestReflection}"` : "Sistema aguardando dados de entrada para processar análise de legado..."}
        </p>
        <div className="absolute -bottom-2 -right-2 opacity-5">
           <i className="fas fa-robot text-6xl"></i>
        </div>
      </section>
      
      {/* Timeline Quick View */}
      <div className="bg-slate-900/30 border border-white/5 rounded-3xl p-6">
         <div className="flex justify-between items-center mb-4">
            <h4 className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Log Recente</h4>
            <i className="fas fa-arrow-right text-[10px] text-slate-700"></i>
         </div>
         <div className="space-y-4">
            {entries.slice(0, 2).map(e => (
              <div key={e.id} className="text-[11px] text-slate-400 border-l border-slate-800 pl-3">
                 <p className="line-clamp-2 italic opacity-80 leading-snug">"{e.content}"</p>
              </div>
            ))}
            {entries.length === 0 && <p className="text-[10px] text-slate-700 italic text-center py-2">Sem logs disponíveis.</p>}
         </div>
      </div>
    </div>
  );
};

const MetricProgress: React.FC<{ label: string; value: number; max: number; color: 'blue' | 'cyan' }> = ({ label, value, max, color }) => (
  <div className="space-y-2">
    <div className="flex justify-between items-end">
       <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{label}</span>
       <span className="text-[9px] font-mono font-bold text-slate-200">{value}/{max}</span>
    </div>
    <div className="h-1.5 bg-slate-950 rounded-full overflow-hidden">
       <div 
         className={`h-full transition-all duration-1000 ${color === 'blue' ? 'bg-blue-600' : 'bg-cyan-600'}`} 
         style={{ width: `${(value/max)*100}%` }}
       ></div>
    </div>
  </div>
);

const SmallIndicator: React.FC<{ active: boolean; label: string; color: string }> = ({ active, label, color }) => {
  const colorMap: Record<string, string> = {
    amber: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
    emerald: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
    cyan: 'text-cyan-500 bg-cyan-500/10 border-cyan-500/20',
    rose: 'text-rose-500 bg-rose-500/10 border-rose-500/20'
  };
  return (
    <div className={`flex flex-col items-center py-2 rounded-xl border transition-opacity ${active ? colorMap[color] : 'bg-slate-950/40 border-slate-800 text-slate-800 opacity-40'}`}>
       <span className="text-[8px] font-black">{label}</span>
       <div className={`w-1 h-1 rounded-full mt-1 ${active ? 'bg-current' : 'bg-slate-800'}`}></div>
    </div>
  );
};

export default Dashboard;
