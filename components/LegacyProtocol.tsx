
import React from 'react';
import { LifeMetrics } from '../types';

interface LegacyProtocolProps {
  metrics: LifeMetrics;
  setMetrics: React.Dispatch<React.SetStateAction<LifeMetrics>>;
}

const LegacyProtocol: React.FC<LegacyProtocolProps> = ({ metrics, setMetrics }) => {
  const updateRole = (val: number) => {
    setMetrics(prev => ({ ...prev, fatherRoleRating: val }));
  };

  const getAge = (birthDateStr: string) => {
    const [day, month, year] = birthDateStr.split('/').map(Number);
    const birthDate = new Date(year, month - 1, day);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const daughters = [
    { name: 'Esther', birth: '08/11/2007', stage: 'Adolescência Tardia' },
    { name: 'Sarah', birth: '17/02/2013', stage: 'Pré-Adolescência' }
  ];

  const legacyProjections = [
    {
      age: 18,
      label: 'Independência Formal',
      fatherGuide: 'Forte bússola moral e clareza de propósito.',
      fatherFriend: 'Dificuldade com limites e busca por validação externa.'
    },
    {
      age: 25,
      label: 'Consolidação de Carreira',
      fatherGuide: 'Resiliência técnica e integridade profissional.',
      fatherFriend: 'Fragilidade diante de críticas e instabilidade emocional.'
    },
    {
      age: 40,
      label: 'Liderança e Família',
      fatherGuide: 'Transmissão do legado de dignidade para a próxima geração.',
      fatherFriend: 'Repetição de padrões de permissividade e falta de raízes.'
    }
  ];

  const rating = metrics.fatherRoleRating;

  return (
    <div className="space-y-8 animate-fadeIn pb-24 max-w-2xl mx-auto px-1">
      {/* Contexto de Influência */}
      <section className="bg-slate-900/60 p-6 rounded-[2.5rem] border border-white/5">
        <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6 px-1 flex items-center gap-2">
           <i className="fas fa-users text-blue-500"></i> Janela de Influência Crítica
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {daughters.map(d => {
            const age = getAge(d.birth);
            const influenceProgress = Math.min((age / 18) * 100, 100);
            return (
              <div key={d.name} className="bg-slate-950 p-5 rounded-3xl border border-white/5 space-y-3">
                 <div className="flex justify-between items-center">
                    <span className="text-sm font-bold text-white">{d.name}</span>
                    <span className="text-[10px] font-mono text-blue-400">{age} anos</span>
                 </div>
                 <div className="flex justify-between items-center text-[8px] text-slate-500 uppercase tracking-widest">
                    <span>{d.stage}</span>
                    <span className="opacity-50 font-mono">Nasc: {d.birth}</span>
                 </div>
                 <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${age >= 18 ? 'bg-emerald-500' : 'bg-blue-500'}`} 
                      style={{ width: `${influenceProgress}%` }}
                    ></div>
                 </div>
                 <p className="text-[8px] italic text-slate-600">
                   {age >= 18 ? 'Transição para Autonomia Adulta' : `${18 - age} anos para autonomia formal`}
                 </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Simulador de Impacto de Longo Prazo */}
      <section className="bg-slate-900/40 p-6 rounded-[2.5rem] border border-white/5 shadow-inner">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-violet-600/10 flex items-center justify-center text-violet-400">
             <i className="fas fa-project-diagram"></i>
          </div>
          <div>
             <h3 className="text-sm font-black text-white uppercase tracking-widest">Simulação de Impacto (Legado)</h3>
             <p className="text-[8px] text-slate-500 font-mono">PROJEÇÃO DE VETOR DE CARÁTER</p>
          </div>
        </div>

        <div className="space-y-12 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[1px] before:bg-slate-800">
          {legacyProjections.map((proj, idx) => {
            const isPositive = rating >= 4;
            const isNegative = rating <= 2;
            const isNeutral = rating === 3;

            return (
              <div key={idx} className="relative pl-8 group">
                <div className={`absolute left-0 top-1.5 w-6 h-6 rounded-full border-4 border-[#020617] flex items-center justify-center z-10 transition-colors ${
                  isPositive ? 'bg-emerald-500' : isNegative ? 'bg-red-500' : 'bg-blue-500'
                }`}>
                  <span className="text-[8px] font-black text-white">{proj.age}</span>
                </div>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-baseline">
                    <h4 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">{proj.label}</h4>
                    <span className="text-[8px] font-mono text-slate-600">MARCO_{proj.age}A</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className={`p-4 rounded-2xl border transition-all ${
                      isPositive ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-slate-950/40 border-slate-800 opacity-40 group-hover:opacity-60'
                    }`}>
                      <span className="text-[8px] font-black text-emerald-500 uppercase block mb-2">Se: Pai-Guia (Consistente)</span>
                      <p className="text-[10px] text-slate-300 leading-relaxed font-light">{proj.fatherGuide}</p>
                    </div>

                    <div className={`p-4 rounded-2xl border transition-all ${
                      isNegative ? 'bg-red-500/10 border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.1)]' : 'bg-slate-950/40 border-slate-800 opacity-40 group-hover:opacity-60'
                    }`}>
                      <span className="text-[8px] font-black text-red-500 uppercase block mb-2">Se: Pai-Amigo (Permissivo)</span>
                      <p className="text-[10px] text-slate-300 leading-relaxed font-light">{proj.fatherFriend}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-10 p-4 bg-slate-950 rounded-2xl border border-white/5 flex items-center gap-4">
           <div className={`w-3 h-3 rounded-full animate-pulse ${rating >= 4 ? 'bg-emerald-500' : rating <= 2 ? 'bg-red-500' : 'bg-blue-500'}`}></div>
           <p className="text-[9px] font-mono text-slate-500 uppercase leading-none">
             Status de Projeção Atual: <span className="text-slate-300">{
               rating >= 4 ? 'Vetor de Autonomia em Alta' : 
               rating <= 2 ? 'Vetor de Dependência Detectado' : 
               'Equilíbrio Instável - Requer Atenção'
             }</span>
           </p>
        </div>
      </section>

      <section className="bg-slate-900 p-8 rounded-[2.5rem] border border-blue-500/20 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 opacity-5 -mt-8 -mr-8">
           <i className="fas fa-shield-halved text-[200px] text-blue-400"></i>
        </div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400">
               <i className="fas fa-landmark"></i>
            </div>
            <div>
               <h3 className="text-xl font-bold text-white tracking-tight">Postura Paternal</h3>
               <p className="text-[10px] text-slate-500 font-mono uppercase">Definição de Papel Operacional</p>
            </div>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed italic mb-8 border-l-2 border-blue-500 pl-4">
            "Para ser um pai efetivo para Sarah e Esther, devo trocar a busca por afeição imediata pela construção de segurança e valores de longo prazo."
          </p>

          <div className="space-y-6">
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Espectro de Atuação Hoje</span>
                <span className="text-xs font-mono text-blue-400">
                  {metrics.fatherRoleRating <= 2 ? 'PERMISSIVO / AMIGO' : 
                   metrics.fatherRoleRating === 3 ? 'EQUILIBRADO' : 'GUIA / AUTORIDADE'}
                </span>
              </div>
              
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((val) => (
                  <button
                    key={val}
                    onClick={() => updateRole(val)}
                    className={`h-12 rounded-xl border transition-all flex items-center justify-center font-black ${
                      metrics.fatherRoleRating === val 
                        ? 'bg-blue-600 border-blue-400 text-white shadow-lg shadow-blue-900/40' 
                        : 'bg-slate-950 border-slate-800 text-slate-600'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
              <div className="flex justify-between text-[8px] font-mono text-slate-600 uppercase px-1">
                <span>Amigo (Foco no 'Sim')</span>
                <span>Pai (Foco no 'Certo')</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-900/50 p-6 rounded-3xl border border-slate-800">
           <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
             <i className="fas fa-check-double text-emerald-500"></i> Vitórias de Autoridade
           </h4>
           <ul className="space-y-3">
             <li className="text-[10px] text-slate-400 flex gap-2">
                <i className="fas fa-caret-right text-blue-500"></i>
                Dizer um 'não' necessário sem culpa.
             </li>
             <li className="text-[10px] text-slate-400 flex gap-2">
                <i className="fas fa-caret-right text-blue-500"></i>
                Defender um valor de justiça ou verdade.
             </li>
             <li className="text-[10px] text-slate-400 flex gap-2">
                <i className="fas fa-caret-right text-blue-500"></i>
                Prover segurança através da estabilidade emocional.
             </li>
           </ul>
        </div>
        
        <div className="bg-slate-900/50 p-6 rounded-3xl border border-slate-800">
           <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
             <i className="fas fa-triangle-exclamation text-amber-500"></i> Armadilhas do 'Amigo'
           </h4>
           <ul className="space-y-3">
             <li className="text-[10px] text-slate-400 flex gap-2">
                <i className="fas fa-caret-right text-amber-500"></i>
                Ceder apenas para evitar conflito.
             </li>
             <li className="text-[10px] text-slate-400 flex gap-2">
                <i className="fas fa-caret-right text-amber-500"></i>
                Esconder a verdade para ser 'legal'.
             </li>
             <li className="text-[10px] text-slate-400 flex gap-2">
                <i className="fas fa-caret-right text-amber-500"></i>
                Buscar validação emocional das filhas.
             </li>
           </ul>
        </div>
      </div>
    </div>
  );
};

export default LegacyProtocol;
