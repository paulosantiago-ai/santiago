
import React, { useEffect, useRef } from 'react';
import { LifeMetrics } from '../types';

interface WakeAlarmProps {
  metrics: LifeMetrics;
  onClose: () => void;
}

const WakeAlarm: React.FC<WakeAlarmProps> = ({ metrics, onClose }) => {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscillatorsRef = useRef<OscillatorNode[]>([]);

  const startMorningMusic = () => {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new AudioContextClass();
    audioCtxRef.current = ctx;

    const now = ctx.currentTime;
    const duration = 20; // Duração da rampa em segundos

    const createSunriseTone = (baseFreq: number, targetFreq: number, maxVol: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      
      // Configuração de Frequência (Rampa Exponencial para soar natural ao ouvido)
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(targetFreq, now + duration);
      
      // Configuração de Volume (Rampa Linear para um surgimento suave)
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(maxVol, now + duration);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      oscillatorsRef.current.push(osc);
    };

    // Tom Principal (A2 -> A4)
    createSunriseTone(110, 440, 0.08); 
    
    // Harmônico de Apoio (E3 -> E5) para dar profundidade
    createSunriseTone(164.81, 659.25, 0.04);
  };

  const stopMusic = () => {
    oscillatorsRef.current.forEach(osc => {
      try { 
        // Fade out rápido antes de parar para evitar estalo audível
        osc.stop(audioCtxRef.current ? audioCtxRef.current.currentTime + 0.5 : undefined); 
      } catch(e) {}
    });
    setTimeout(() => {
      audioCtxRef.current?.close();
      onClose();
    }, 600);
  };

  useEffect(() => {
    startMorningMusic();
    return () => {
      oscillatorsRef.current.forEach(osc => {
        try { osc.stop(); } catch(e) {}
      });
      audioCtxRef.current?.close();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-6 animate-fadeIn">
      <div className="max-w-lg w-full bg-slate-900 border border-amber-500/50 rounded-3xl p-10 shadow-[0_0_50px_rgba(245,158,11,0.3)] text-center space-y-8">
        <div className="flex justify-center">
           <div className="w-24 h-24 bg-amber-600/10 border border-amber-500/30 rounded-full flex items-center justify-center relative">
              <div className="absolute inset-0 bg-amber-500/10 rounded-full animate-ping"></div>
              <i className="fas fa-sun text-4xl text-amber-400 z-10"></i>
           </div>
        </div>

        <div className="space-y-2">
           <h2 className="text-3xl font-light text-slate-100 uppercase tracking-widest">Protocolo Startup</h2>
           <p className="text-amber-400 font-mono text-sm">HORÁRIO DE INICIALIZAÇÃO: {metrics.wakeUpHour}</p>
        </div>

        <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 text-left space-y-4">
           <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
              <i className="fas fa-list-check"></i> Procedimentos Operacionais (SOP):
           </h3>
           <ul className="space-y-3">
              <li className="flex items-center gap-3 text-sm text-slate-300">
                 <div className="w-6 h-6 rounded bg-blue-500/20 flex items-center justify-center">
                    <i className="fas fa-glass-water text-[10px] text-blue-400"></i>
                 </div>
                 <span>Reidratação Instantânea (500ml H₂O)</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-slate-300">
                 <div className="w-6 h-6 rounded bg-amber-500/20 flex items-center justify-center">
                    <i className="fas fa-cloud-sun text-[10px] text-amber-400"></i>
                 </div>
                 <span>Exposição à Luz Solar (Sync Circadiano)</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-slate-300">
                 <div className="w-6 h-6 rounded bg-emerald-500/20 flex items-center justify-center">
                    <i className="fas fa-stethoscope text-[10px] text-emerald-400"></i>
                 </div>
                 <span>Check de Hardware Post-Op</span>
              </li>
           </ul>
        </div>

        <div className="flex flex-col gap-4">
          <button 
            onClick={stopMusic}
            className="w-full bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-bold py-4 rounded-xl transition-all uppercase tracking-widest shadow-lg shadow-amber-900/20"
          >
            Iniciar Dia Operacional
          </button>
        </div>
        
        <div className="pt-4 border-t border-slate-800/50">
           <p className="text-[10px] text-slate-500 italic leading-relaxed">
             Sinal senoidal em rampa ascendente (110Hz → 440Hz) ativo para induzir o estado de vigília sem estresse adrenérgico.
           </p>
        </div>
      </div>
    </div>
  );
};

export default WakeAlarm;
