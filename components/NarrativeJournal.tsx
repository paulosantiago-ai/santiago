
import React, { useState, useMemo } from 'react';
import { JournalEntry } from '../types';
import { analyzeNarrative } from '../services/geminiService';
import { NARRATIVE_PROMPTS } from '../constants';

interface NarrativeJournalProps {
  entries: JournalEntry[];
  setEntries: React.Dispatch<React.SetStateAction<JournalEntry[]>>;
}

const NarrativeJournal: React.FC<NarrativeJournalProps> = ({ entries, setEntries }) => {
  const [content, setContent] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Seleciona um prompt baseado no dia do ano para rotação automática
  const currentPrompt = useMemo(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = now.getTime() - start.getTime();
    const oneDay = 1000 * 60 * 60 * 24;
    const dayOfYear = Math.floor(diff / oneDay);
    return NARRATIVE_PROMPTS[dayOfYear % NARRATIVE_PROMPTS.length];
  }, []);

  const saveEntry = async () => {
    if (!content.trim()) return;
    setIsAnalyzing(true);
    try {
      const aiReflections = await analyzeNarrative(content);
      const newEntry: JournalEntry = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        content,
        aiReflections
      };
      setEntries([newEntry, ...entries]);
      setContent('');
    } catch (e) {
      console.error(e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fadeIn h-full pb-20">
      <div className="space-y-6">
        <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 flex flex-col h-[400px]">
          <h3 className="text-lg font-medium mb-4 flex justify-between items-center">
            <span>Fluxo de Consciência</span>
            <span className="text-xs text-slate-500 font-mono">DIGNIDADE // VERDADE</span>
          </h3>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Escreva sobre suas frustrações, conquistas com as filhas ou projetos. Não censure..."
            className="flex-1 bg-slate-900 border border-slate-700 rounded-xl p-4 text-slate-200 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed"
          ></textarea>
          <button
            onClick={saveEntry}
            disabled={isAnalyzing || !content.trim()}
            className="mt-4 bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isAnalyzing ? (
              <>
                <i className="fas fa-brain fa-spin"></i>
                <span>Processando Perspectiva Estratégica...</span>
              </>
            ) : (
              <>
                <i className="fas fa-feather"></i>
                <span>Integrar à Narrativa</span>
              </>
            )}
          </button>
        </div>

        <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
           <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
             <i className="fas fa-lightbulb text-amber-500"></i> Prompt de Hoje
           </h4>
           <p className="text-slate-300 italic">"{currentPrompt}"</p>
        </div>
      </div>

      <div className="overflow-y-auto max-h-[700px] space-y-6 pr-2">
        {entries.length === 0 && (
          <div className="text-center py-20 text-slate-600">
            <i className="fas fa-layer-group text-4xl mb-4 opacity-20"></i>
            <p>Seu registro histórico está vazio. Comece a escrever para ressignificar sua jornada.</p>
          </div>
        )}
        {entries.map(entry => (
          <div key={entry.id} className="bg-slate-800/40 border border-slate-700 p-6 rounded-2xl space-y-4 shadow-lg border-l-4 border-l-slate-600">
            <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono">
               <span>DATA: {new Date(entry.date).toLocaleDateString('pt-BR')}</span>
               <span>REF: {entry.id.slice(-4)}</span>
            </div>
            <p className="text-slate-300 whitespace-pre-wrap text-sm leading-relaxed">{entry.content}</p>
            
            {entry.aiReflections && (
              <div className="bg-indigo-950/40 border border-indigo-500/30 p-5 mt-6 rounded-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 opacity-5">
                   <i className="fas fa-shield-alt text-6xl text-indigo-400"></i>
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse"></div>
                  <h5 className="text-[10px] text-indigo-400 font-bold uppercase tracking-[0.2em]">Perspectiva Estratégica</h5>
                </div>
                <p className="text-xs text-slate-400 italic leading-relaxed font-light">{entry.aiReflections}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default NarrativeJournal;
