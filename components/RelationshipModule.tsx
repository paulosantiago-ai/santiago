
import React, { useState, useEffect } from 'react';
import { LifeMetrics } from '../types';

interface RelationshipModuleProps {
  metrics: LifeMetrics;
  setMetrics: React.Dispatch<React.SetStateAction<LifeMetrics>>;
}

const RelationshipModule: React.FC<RelationshipModuleProps> = ({ metrics, setMetrics }) => {
  const [activeTab, setActiveTab] = useState<'algorithm' | 'simulated' | 'social'>('social');
  
  // States para o Simulador de ROI Social
  const [socialValue, setSocialValue] = useState(5);
  const [energyCost, setEnergyCost] = useState(5);
  const [familyConflict, setFamilyConflict] = useState(false);

  useEffect(() => {
    if ((window as any).mermaid) {
      (window as any).mermaid.contentLoaded();
    }
  }, [activeTab]);

  const paternalLogic = `
    flowchart TD
      INPUT["ENTRADA: Pedido/Interação"] --> FILTER1{"1. NATUREZA"}
      FILTER1 -- "É Vital?" --> NEED["NECESSIDADE"]
      FILTER1 -- "É Desejo?" --> WANT["DESEJO"]
      NEED --> ACTION_NEED["PROVER E ORIENTAR"]
      WANT --> FILTER2{"2. CARÁTER"}
      FILTER2 -- "Gera Autonomia" --> YES_WANT["CONCEDER + CONDIÇÃO"]
      FILTER2 -- "Gera Dependência" --> NO_ESSENTIAL["BLOQUEAR"]
      style NEED fill:#064e3b,stroke:#10b981,color:#fff
      style NO_ESSENTIAL fill:#7f1d1d,stroke:#ef4444,color:#fff
  `;

  const socialFilterAlgorithm = `
    flowchart TD
      EVENT["ESTÍMULO SOCIAL"] --> Q90{"REGRA DOS 90%"}
      Q90 -- "< 90% (RUÍDO)" --> COST{"CUSTO DE OPORTUNIDADE"}
      Q90 -- ">= 90% (SINAL)" --> ALIGN["ALINHAMENTO ESTRATÉGICO"]
      
      COST -- "Drena Energia Vital" --> REJECT["RECUSAR COM DIGNIDADE"]
      COST -- "Valor Futuro Alto" --> ALIGN
      
      ALIGN --> FAMILY{"IMPACTO FAMÍLIA? <br/>(Esposa/Filhas)"}
      FAMILY -- "Gera Sobrecarga ou Ausência" --> REJECT
      FAMILY -- "Fortalece Unidade/Exemplo" --> ACCEPT["ACEITAR E ENGAJAR"]
      
      style REJECT fill:#450a0a,stroke:#dc2626,color:#fff
      style ACCEPT fill:#1e3a8a,stroke:#3b82f6,color:#fff
      style EVENT fill:#0f172a,stroke:#1e293b,color:#fff
  `;

  const calculateSocialROI = () => {
    let score = socialValue * 2 - energyCost;
    if (familyConflict) score -= 12; // Aumento do peso negativo para conflito familiar
    return score;
  };

  const roiScore = calculateSocialROI();

  return (
    <div className="space-y-6 animate-fadeIn pb-24">
      {/* Header Central de Comando */}
      <div className="bg-slate-900/80 p-6 rounded-[2rem] border border-blue-500/20 shadow-xl">
        <div className="flex items-center gap-4 mb-6">
           <div className="w-12 h-12 rounded-2xl bg-blue-600/20 flex items-center justify-center text-blue-400 border border-blue-500/30">
              <i className="fas fa-diagram-project text-xl"></i>
           </div>
           <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Protocolo de Relações</h2>
              <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Family-First Matrix V1.1</p>
           </div>
        </div>
        
        <div className="flex bg-slate-950 p-1 rounded-xl border border-white/5 overflow-x-auto no-scrollbar">
           <TabButton active={activeTab === 'social'} label="Filtro Social" onClick={() => setActiveTab('social')} />
           <TabButton active={activeTab === 'algorithm'} label="Lógica Paternal" onClick={() => setActiveTab('algorithm')} />
           <TabButton active={activeTab === 'simulated'} label="Simulador de Casos" onClick={() => setActiveTab('simulated')} />
        </div>
      </div>

      {activeTab === 'social' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Algoritmo Visual */}
          <div className="bg-slate-950 p-6 rounded-[2.5rem] border border-white/10 overflow-x-auto custom-scroll shadow-inner">
             <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6 text-center">Filtro de Sinal Social (Unidade Familiar)</h3>
             <div className="flex justify-center min-w-[500px]">
                <div className="mermaid w-full">
                  {socialFilterAlgorithm}
                </div>
             </div>
          </div>

          {/* Calculador de ROI Social */}
          <div className="bg-slate-900/50 p-8 rounded-[2.5rem] border border-amber-500/20 shadow-2xl">
              <div className="flex items-center gap-3 mb-8">
                 <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                    <i className="fas fa-calculator"></i>
                 </div>
                 <div>
                    <h4 className="text-sm font-black text-white uppercase tracking-widest">Social & Family ROI</h4>
                    <p className="text-[8px] text-slate-500 font-mono uppercase">Equilíbrio de Carga Operacional</p>
                 </div>
              </div>

              <div className="space-y-6">
                 <div className="space-y-3">
                    <div className="flex justify-between text-[10px] font-mono uppercase">
                       <span className="text-slate-400">Valor Estratégico / Network</span>
                       <span className="text-amber-400">{socialValue}/10</span>
                    </div>
                    <input type="range" min="0" max="10" value={socialValue} onChange={(e) => setSocialValue(parseInt(e.target.value))} className="w-full h-2 bg-slate-800 rounded-lg appearance-none accent-amber-500" />
                 </div>

                 <div className="space-y-3">
                    <div className="flex justify-between text-[10px] font-mono uppercase">
                       <span className="text-slate-400">Drenagem de Energia / Tempo</span>
                       <span className="text-red-400">{energyCost}/10</span>
                    </div>
                    <input type="range" min="0" max="10" value={energyCost} onChange={(e) => setEnergyCost(parseInt(e.target.value))} className="w-full h-2 bg-slate-800 rounded-lg appearance-none accent-red-500" />
                 </div>

                 <button 
                   onClick={() => setFamilyConflict(!familyConflict)}
                   className={`w-full p-4 rounded-xl border flex items-center justify-between transition-all ${
                     familyConflict ? 'bg-red-600/10 border-red-500/40 text-red-500' : 'bg-slate-950 border-white/5 text-slate-600'
                   }`}
                 >
                    <span className="text-[10px] font-black uppercase tracking-widest">Prejudica Esposa ou Filhas?</span>
                    <i className={`fas ${familyConflict ? 'fa-check-square' : 'fa-square'}`}></i>
                 </button>

                 <div className={`p-6 rounded-2xl border flex items-center justify-between ${
                   roiScore > 5 ? 'bg-emerald-600/10 border-emerald-500/30' : 'bg-red-600/10 border-red-500/30'
                 }`}>
                    <div>
                       <span className="text-[8px] font-mono text-slate-500 uppercase block mb-1">Status de Execução</span>
                       <span className={`text-xl font-black ${roiScore > 5 ? 'text-emerald-500' : 'text-red-500'}`}>
                         {roiScore > 5 ? 'SINAL (AVANÇAR)' : 'RUÍDO (ABORTAR)'}
                       </span>
                    </div>
                    <div className="text-right">
                       <span className="text-[8px] font-mono text-slate-500 uppercase block mb-1">Impacto Sistêmico</span>
                       <span className="text-lg font-mono font-bold text-white">{roiScore}</span>
                    </div>
                 </div>
              </div>
          </div>

          {/* Modelos de Resposta */}
          <div className="bg-slate-900/30 p-6 rounded-[2rem] border border-white/5">
             <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">A Arte do "Não" Estratégico</h4>
             <div className="space-y-3">
                <ResponseTemplate 
                  title="Convite Fora de Hora" 
                  template="Obrigado pela lembrança. No momento, estou priorizando o tempo com minha família e o suporte à minha esposa, então não poderei me ausentar. Em outra oportunidade, quem sabe!" 
                />
                <ResponseTemplate 
                  title="Compromisso de Baixo ROI" 
                  template="Agradeço o convite, mas estou em uma fase de gestão rígida de energia e meu tempo está totalmente alocado para compromissos familiares e projetos internos." 
                />
             </div>
          </div>
        </div>
      )}

      {activeTab === 'algorithm' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-slate-950 p-6 rounded-[2.5rem] border border-white/10 overflow-x-auto shadow-inner">
             <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6 text-center">Protocolo Paternal & Conjugal</h3>
             <div className="flex justify-center min-w-[400px]">
                <div className="mermaid">
                  {paternalLogic}
                </div>
             </div>
          </div>

          <div className="bg-slate-900/40 p-6 rounded-[2.5rem] border border-white/5 shadow-xl">
             <div className="flex justify-between items-center mb-6 px-2">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Fator de Presença</span>
                <span className="text-xl font-mono font-bold text-blue-500">{metrics.fatherRoleRating}/5</span>
             </div>
             <input 
               type="range" min="1" max="5" step="1"
               value={metrics.fatherRoleRating} 
               onChange={(e) => setMetrics(prev => ({...prev, fatherRoleRating: parseInt(e.target.value)}))}
               className="w-full h-3 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500" 
             />
             <div className="flex justify-between text-[9px] font-black text-slate-600 uppercase mt-4 px-1">
               <span className="text-red-900/40">Inércia Social</span>
               <span className="text-blue-500">Liderança Familiar</span>
             </div>
          </div>
        </div>
      )}

      {activeTab === 'simulated' && (
        <div className="space-y-4 animate-fadeIn">
           <SimulationCase 
             caseTitle="Reunião extra desnecessária no trabalho"
             input="Demanda Social/Profissional"
             process="Filtro Impacto Família -> Esposa sobrecarregada com Sarah/Esther"
             output="REJEITAR. Delegar ou agendar para horário operacional."
             status="ESTABILIDADE MANTIDA"
           />
           <SimulationCase 
             caseTitle="Necessidade de Esther por orientação"
             input="Demanda de Legado"
             process="Natureza Vital -> Necessidade de Mentor"
             output="APROVAR. Prioridade absoluta sobre qualquer ruído externo."
             status="AUTORIDADE REFORÇADA"
             positive
           />
        </div>
      )}
    </div>
  );
};

const TabButton: React.FC<{ active: boolean, label: string, onClick: () => void }> = ({ active, label, onClick }) => (
  <button 
    onClick={onClick}
    className={`whitespace-nowrap px-6 py-4 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${
      active ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'
    }`}
  >
    {label}
  </button>
);

const ResponseTemplate: React.FC<{ title: string, template: string }> = ({ title, template }) => (
  <div className="bg-slate-950/60 p-4 rounded-xl border border-white/5 space-y-2">
     <div className="flex justify-between items-center">
        <span className="text-[8px] font-black text-blue-400 uppercase tracking-widest block">{title}</span>
        <button 
          onClick={() => { navigator.clipboard.writeText(template); alert('Template copiado.'); }}
          className="text-[10px] text-slate-500 hover:text-white"
        >
          <i className="fas fa-copy"></i>
        </button>
     </div>
     <p className="text-[10px] text-slate-400 italic font-light leading-relaxed">"{template}"</p>
  </div>
);

const SimulationCase: React.FC<{ caseTitle: string, input: string, process: string, output: string, status: string, positive?: boolean }> = ({ caseTitle, input, process, output, status, positive }) => (
  <div className="bg-slate-900/50 p-6 rounded-[2rem] border border-white/5 space-y-5 shadow-lg">
    <div className="flex justify-between items-start gap-4">
       <h5 className="text-sm font-bold text-slate-100">{caseTitle}</h5>
       <span className={`text-[9px] font-black px-3 py-1.5 rounded-lg border shrink-0 ${positive ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-blue-500/10 border-blue-500/20 text-blue-400'}`}>
         {status}
       </span>
    </div>
    <div className="grid grid-cols-1 gap-2 bg-slate-950/40 p-4 rounded-xl text-[10px]">
       <div className="flex gap-2"><span className="text-slate-600 w-12">INPUT:</span><span className="text-slate-400">{input}</span></div>
       <div className="flex gap-2"><span className="text-slate-600 w-12">PROCESSO:</span><span className="text-slate-400">{process}</span></div>
       <div className="flex gap-2"><span className="text-slate-600 w-12">OUTPUT:</span><span className="text-slate-400">{output}</span></div>
    </div>
  </div>
);

export default RelationshipModule;
