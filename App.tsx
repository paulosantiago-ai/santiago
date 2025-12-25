
import React, { useState, useEffect } from 'react';
import { AppView, Project, JournalEntry, LifeMetrics } from './types';
import Dashboard from './components/Dashboard';
import FocusManager from './components/FocusManager';
import NarrativeJournal from './components/NarrativeJournal';
import AIMentor from './components/AIMentor';
import LifeTracker from './components/LifeTracker';
import EssentialismStudy from './components/EssentialismStudy';
import SleepAlarm from './components/SleepAlarm';
import WakeAlarm from './components/WakeAlarm';
import ImageEditor from './components/ImageEditor';
import Nexus from './components/Nexus';
import LegacyProtocol from './components/LegacyProtocol';
import RelationshipModule from './components/RelationshipModule';

const STORAGE_KEYS = {
  METRICS: 'santiago_os_metrics',
  PROJECTS: 'santiago_os_projects',
  JOURNAL: 'santiago_os_journal'
};

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  
  const [projects, setProjects] = useState<Project[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PROJECTS);
    return saved ? JSON.parse(saved) : [];
  });
  
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.JOURNAL);
    return saved ? JSON.parse(saved) : [];
  });
  
  const [metrics, setMetrics] = useState<LifeMetrics>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.METRICS);
    return saved ? JSON.parse(saved) : {
      energy: 7, meaning: 5, healthCheck: false, familyTime: true, postOpMeds: false,
      lowFatDiet: false, hydrationLevel: 3, sleepQuality: 5, sleepHours: 6,
      medsLog: { rivotril: false, donaren: false, melatonin: false },
      digestiveFlow: 1, alarmEnabled: true, bedtimeHour: '22:00',
      wakeUpAlarmEnabled: true, wakeUpHour: '06:00',
      fatherRoleRating: 3
    };
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.METRICS, JSON.stringify(metrics));
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects));
    localStorage.setItem(STORAGE_KEYS.JOURNAL, JSON.stringify(journalEntries));
  }, [metrics, projects, journalEntries]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const [isSleepAlarmActive, setIsSleepAlarmActive] = useState(false);
  const [isWakeAlarmActive, setIsWakeAlarmActive] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const current = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      if (metrics.alarmEnabled && current === metrics.bedtimeHour && !isSleepAlarmActive && !isWakeAlarmActive) setIsSleepAlarmActive(true);
      if (metrics.wakeUpAlarmEnabled && current === metrics.wakeUpHour && !isWakeAlarmActive && !isSleepAlarmActive) setIsWakeAlarmActive(true);
    }, 1000);
    return () => clearInterval(interval);
  }, [metrics, isSleepAlarmActive, isWakeAlarmActive]);

  const navigateTo = (view: AppView) => {
    setActiveView(view);
    setIsDrawerOpen(false);
    window.scrollTo(0, 0);
  };

  const exportSystemData = () => {
    const data = { 
      timestamp: new Date().toISOString(), 
      user: "Paulo Santiago",
      payload: { metrics, projects, journalEntries } 
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `santiago_os_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const primaryTabs = [
    { id: 'dashboard', icon: 'fa-house', label: 'Home' },
    { id: 'focus', icon: 'fa-bullseye', label: 'Foco' },
    { id: 'mentor', icon: 'fa-robot', label: 'Mentor' },
    { id: 'life', icon: 'fa-bolt-lightning', label: 'Vida' },
  ];

  const drawerModules = [
    { id: 'relationships', icon: 'fa-people-group', label: 'Relações', color: 'pink' },
    { id: 'study', icon: 'fa-book-open', label: 'Estudo', color: 'amber' },
    { id: 'narrative', icon: 'fa-feather-pointed', label: 'Diário', color: 'violet' },
    { id: 'nexus', icon: 'fa-satellite-dish', label: 'Nexus', color: 'cyan' },
    { id: 'legacy', icon: 'fa-shield-halved', label: 'Legado', color: 'slate' },
    { id: 'design', icon: 'fa-wand-magic-sparkles', label: 'Lab Img', color: 'sky' },
  ];

  return (
    <div className="flex flex-col h-screen bg-[#020617] text-slate-100 selection:bg-blue-500/30 overflow-hidden">
      {isSleepAlarmActive && <SleepAlarm metrics={metrics} setMetrics={setMetrics} onClose={() => setIsSleepAlarmActive(false)} />}
      {isWakeAlarmActive && <WakeAlarm metrics={metrics} onClose={() => setIsWakeAlarmActive(false)} />}

      {/* Header Fixo */}
      <header className="px-5 py-3 glass-panel z-50 shrink-0 border-b border-white/5">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-lg bg-blue-600/20 flex items-center justify-center border border-blue-500/30">
                <i className="fas fa-microchip text-blue-500 text-xs"></i>
             </div>
             <div>
                <h1 className="text-[10px] font-black text-white uppercase tracking-[0.2em] leading-none mb-1">Santiago OS</h1>
                <div className="text-[7px] font-mono text-slate-500 uppercase flex items-center gap-1.5">
                   <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse"></span>
                   <span>CORE_LINK: ONLINE</span>
                </div>
             </div>
          </div>
          <div className="text-right">
             <div className="text-xs font-mono font-bold text-slate-300">
                {currentTime.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
             </div>
          </div>
        </div>
      </header>

      {/* Área de Conteúdo Principal */}
      <main className="flex-1 overflow-y-auto custom-scroll relative bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-blue-900/5 via-transparent to-transparent">
        <div className="max-w-xl mx-auto px-4 pt-4 pb-32">
          {activeView === 'dashboard' && <Dashboard metrics={metrics} projects={projects} entries={journalEntries} onNavigate={navigateTo} onExport={exportSystemData} />}
          {activeView === 'nexus' && <Nexus />}
          {activeView === 'focus' && <FocusManager projects={projects} setProjects={setProjects} />}
          {activeView === 'study' && <EssentialismStudy />}
          {activeView === 'narrative' && <NarrativeJournal entries={journalEntries} setEntries={setJournalEntries} />}
          {activeView === 'design' && <ImageEditor />}
          {activeView === 'mentor' && <AIMentor />}
          {activeView === 'life' && <LifeTracker metrics={metrics} setMetrics={setMetrics} />}
          {activeView === 'legacy' && <LegacyProtocol metrics={metrics} setMetrics={setMetrics} />}
          {activeView === 'relationships' && <RelationshipModule metrics={metrics} setMetrics={setMetrics} />}
        </div>
      </main>

      {/* Tab Bar Inferior Premium */}
      <nav className="fixed bottom-0 left-0 right-0 z-[60] glass-panel border-t border-white/10 pb-safe">
        <div className="max-w-xl mx-auto flex items-center justify-around h-20 px-2">
          {primaryTabs.map((tab) => (
            <TabButton 
              key={tab.id}
              icon={tab.icon} 
              label={tab.label}
              active={activeView === tab.id} 
              onClick={() => navigateTo(tab.id as AppView)} 
            />
          ))}
          
          <button
            onClick={() => setIsDrawerOpen(true)}
            className="flex-1 flex flex-col items-center justify-center h-full transition-all group active:scale-90"
          >
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center mb-1 bg-slate-900 border border-white/5 text-slate-500 group-hover:text-blue-400 group-hover:border-blue-500/20 transition-all">
              <i className="fas fa-grid-2 text-base"></i>
            </div>
            <span className="text-[8px] font-black uppercase tracking-[0.2em] text-slate-600 group-hover:text-slate-400">Nexo</span>
          </button>
        </div>
      </nav>

      {/* Drawer de Funcionalidades */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-[100] flex animate-fadeIn">
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-md"
            onClick={() => setIsDrawerOpen(false)}
          ></div>
          <div className="relative w-80 bg-slate-950 h-full shadow-2xl border-r border-white/10 flex flex-col animate-slide-right overflow-hidden">
            <div className="p-6 pt-12 border-b border-white/5 bg-slate-900/40">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h2 className="text-xl font-black text-white uppercase tracking-[0.2em]">Nexo Central</h2>
                  <p className="text-[8px] text-slate-500 font-mono uppercase mt-1">Sistemas Auxiliares</p>
                </div>
                <button 
                  onClick={() => setIsDrawerOpen(false)}
                  className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
                >
                  <i className="fas fa-xmark"></i>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto custom-scroll p-4 space-y-6">
              <div className="space-y-2">
                <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest px-2 mb-2">Laboratórios e Dados</p>
                {drawerModules.map((m) => (
                  <DrawerItem 
                    key={m.id} 
                    icon={m.icon} 
                    label={m.label} 
                    active={activeView === m.id}
                    onClick={() => navigateTo(m.id as AppView)}
                    color={m.color}
                  />
                ))}
              </div>

              <div className="space-y-2">
                <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest px-2 mb-2">Administração</p>
                <button 
                  onClick={exportSystemData}
                  className="w-full flex items-center gap-4 px-4 py-4 rounded-xl transition-all bg-slate-900 border border-white/5 text-slate-400 hover:bg-slate-800 active:scale-95"
                >
                   <div className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center"><i className="fas fa-download text-xs"></i></div>
                   <span className="text-[10px] font-black uppercase tracking-widest">Gerar Backup</span>
                </button>
              </div>
            </div>

            <div className="p-6 border-t border-white/5 bg-slate-900/20 pb-safe">
               <div className="text-center">
                 <div className="text-[8px] font-mono text-slate-700 uppercase tracking-[0.3em] mb-2">PAULO SANTIAGO // INTJ_ENGINEER</div>
                 <div className="text-[10px] text-slate-500 font-light italic">"The best way to predict the future is to invent it."</div>
               </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideRight {
          from { transform: translateX(-100%); }
          to { transform: translateX(0); }
        }
        .animate-slide-right {
          animation: slideRight 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

const TabButton: React.FC<{ icon: string; label: string; active: boolean; onClick: () => void }> = ({ icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`flex-1 flex flex-col items-center justify-center h-full transition-all duration-300 relative ${
      active ? 'text-blue-400' : 'text-slate-500'
    }`}
  >
    {active && (
      <div className="absolute top-0 w-8 h-1 bg-blue-500 rounded-b-full shadow-[0_2px_10px_rgba(59,130,246,0.6)] animate-pulse"></div>
    )}

    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-1 transition-all duration-500 ${
      active 
        ? 'bg-blue-600/20 scale-110 shadow-[0_0_20px_rgba(59,130,246,0.1)]' 
        : 'hover:bg-slate-900/40'
    }`}>
      <i className={`fas ${icon} ${active ? 'text-xl' : 'text-lg'} transition-all duration-300`}></i>
    </div>
    
    <span className={`text-[8px] font-black uppercase tracking-[0.2em] transition-all duration-300 ${
      active ? 'opacity-100 translate-y-0 text-blue-400' : 'opacity-40 translate-y-0.5'
    }`}>
      {label}
    </span>
  </button>
);

const DrawerItem: React.FC<{ icon: string, label: string, active: boolean, onClick: () => void, color?: string }> = ({ icon, label, active, onClick, color }) => {
  const colorClasses: Record<string, string> = {
    blue: 'text-blue-400',
    red: 'text-red-400',
    pink: 'text-pink-400',
    indigo: 'text-indigo-400',
    emerald: 'text-emerald-400',
    amber: 'text-amber-400',
    violet: 'text-violet-400',
    cyan: 'text-cyan-400',
    slate: 'text-slate-400',
    sky: 'text-sky-400',
    orange: 'text-orange-400',
  };

  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all active:scale-[0.98] ${
        active 
          ? 'bg-blue-600/10 border border-blue-500/20 shadow-lg' 
          : 'hover:bg-slate-900/60 border border-transparent'
      }`}
    >
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
        active ? 'bg-blue-600 text-white shadow-lg' : 'bg-slate-900 text-slate-500'
      } ${color && !active ? colorClasses[color] : ''}`}>
        <i className={`fas ${icon} text-sm`}></i>
      </div>
      <span className={`text-[11px] font-black uppercase tracking-[0.15em] transition-colors ${
        active ? 'text-white' : 'text-slate-400'
      }`}>
        {label}
      </span>
      {active && <div className="ml-auto w-1 h-1 bg-blue-500 rounded-full shadow-glow animate-pulse"></div>}
    </button>
  );
};

export default App;
