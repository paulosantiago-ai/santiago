
import React, { useState, useEffect } from 'react';
import { nexusResearch } from '../services/geminiService';

const Nexus: React.FC = () => {
  const [query, setQuery] = useState('');
  const [isResearching, setIsResearching] = useState(false);
  const [result, setResult] = useState<{ text: string; grounding: any[] } | null>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => console.log("Geolocalização não disponível.")
      );
    }
  }, []);

  const handleShare = async (title: string, url: string) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: title,
          url: url,
        });
      } catch (err) {
        console.error('Erro ao compartilhar:', err);
      }
    } else {
      try {
        await navigator.clipboard.writeText(url);
        alert('Link copiado para a área de transferência!');
      } catch (err) {
        console.error('Erro ao copiar link:', err);
      }
    }
  };

  const handleResearch = async () => {
    if (!query.trim() || isResearching) return;
    setIsResearching(true);
    try {
      const data = await nexusResearch(query, location?.lat, location?.lng);
      setResult(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsResearching(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Search Interface */}
      <div className="bg-slate-900 p-5 rounded-[2rem] border border-white/5 shadow-2xl space-y-4">
        <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] px-1">Engine de Pesquisa Estratégica</h3>
        <div className="flex flex-col gap-3">
          <textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Investigar alvo técnico ou geográfico..."
            className="w-full bg-slate-950 border border-white/5 rounded-2xl p-4 text-sm text-slate-200 resize-none h-28 focus:outline-none focus:ring-1 focus:ring-blue-500 leading-relaxed font-light"
          />
          <button
            onClick={handleResearch}
            disabled={isResearching || !query.trim()}
            className="w-full h-14 bg-blue-600 hover:bg-blue-700 rounded-2xl flex items-center justify-center text-white text-xs font-black uppercase tracking-widest disabled:opacity-50 shadow-lg shadow-blue-900/40 active:scale-95 transition-all"
          >
            {isResearching ? <i className="fas fa-sync fa-spin mr-3"></i> : <i className="fas fa-satellite-dish mr-3"></i>}
            {isResearching ? 'Processando Nexus...' : 'Iniciar Investigação'}
          </button>
        </div>
        <div className="flex justify-between items-center px-1">
           <div className="flex items-center gap-2 text-[9px] font-mono uppercase text-slate-600">
             <i className={`fas fa-location-arrow ${location ? 'text-emerald-500' : 'text-slate-800'}`}></i>
             <span>GPS: {location ? 'Fixed' : 'Waiting'}</span>
           </div>
           <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[8px] font-mono text-slate-600 uppercase">Rede Neural On</span>
           </div>
        </div>
      </div>

      {/* Result View */}
      {result && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-slate-950/50 border border-white/5 p-6 rounded-[2rem] space-y-5">
             <div className="flex items-center gap-3 border-b border-white/5 pb-4">
                <div className="w-8 h-8 rounded-lg bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                   <i className="fas fa-microchip text-xs"></i>
                </div>
                <h4 className="text-[11px] font-black text-white uppercase tracking-widest">Relatório de Inteligência</h4>
             </div>
             <div className="text-sm text-slate-400 leading-relaxed whitespace-pre-wrap italic font-light">
                {result.text}
             </div>
          </div>

          {result.grounding && result.grounding.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-[9px] font-black text-slate-600 uppercase tracking-[0.2em] px-4">Fontes e Grounding</h4>
              <div className="space-y-2">
                {result.grounding.map((chunk, i) => {
                  const title = chunk.web?.title || chunk.maps?.title || "Recurso Nexus";
                  const url = chunk.web?.uri || chunk.maps?.uri || "";
                  if (!url) return null;

                  return (
                    <div 
                      key={i} 
                      className="bg-slate-900 border border-white/5 p-4 rounded-2xl flex items-center gap-4 hover:border-blue-500/30 transition-all group relative"
                    >
                      <a 
                        href={url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex-1 flex items-center gap-4 min-w-0"
                      >
                        <div className="w-10 h-10 rounded-xl bg-slate-950 flex items-center justify-center text-blue-400 shrink-0 border border-white/5">
                           <i className={chunk.web ? "fas fa-globe" : "fas fa-map-location-dot"}></i>
                        </div>
                        <div className="flex-1 min-w-0">
                           <p className="text-xs font-bold text-slate-200 truncate group-hover:text-blue-400 transition-colors">{title}</p>
                           <p className="text-[9px] text-slate-600 truncate font-mono opacity-60 uppercase">
                             {new URL(url).hostname}
                           </p>
                        </div>
                        <i className="fas fa-external-link-alt text-[10px] text-slate-700 group-hover:text-blue-500 shrink-0"></i>
                      </a>
                      <button 
                        onClick={(e) => { e.preventDefault(); handleShare(title, url); }}
                        className="w-10 h-10 rounded-xl bg-slate-950 border border-white/5 flex items-center justify-center text-slate-500 hover:text-blue-400 hover:border-blue-500/30 transition-all shrink-0 ml-1 active:scale-90"
                        title="Compartilhar"
                      >
                        <i className="fas fa-share-nodes text-xs"></i>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {!result && !isResearching && (
        <div className="py-16 flex flex-col items-center text-slate-800 opacity-20">
           <i className="fas fa-search-nodes text-5xl mb-6"></i>
           <p className="text-[10px] font-black uppercase tracking-[0.5em] italic">Nexus Data Stream: Idle</p>
        </div>
      )}
    </div>
  );
};

export default Nexus;
