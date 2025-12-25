
import React, { useEffect, useRef } from 'react';
import { LifeMetrics } from '../types';

interface SleepAlarmProps {
  metrics: LifeMetrics;
  setMetrics: React.Dispatch<React.SetStateAction<LifeMetrics>>;
  onClose: () => void;
}

const SleepAlarm: React.FC<SleepAlarmProps> = ({ metrics, onClose, setMetrics }) => {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscillatorsRef = useRef<OscillatorNode[]>([]);

  const startSoftMusic = () => {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new AudioContextClass();
    audioCtxRef.current = ctx;

    const createTone = (freq: number, vol: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + 3);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      oscillatorsRef.current.push(osc);
    };

    // Acordes suaves (Frequências de cura/relaxamento)
    createTone(220, 0.05); // A3
    createTone(164.81, 0.05); // E3
    createTone(130.81, 0.05); // C3
  };

  const stopSoftMusic = () => {
    oscillatorsRef.current.forEach(osc => osc.stop());
    audioCtxRef.current?.close();
    onClose();
  };

  useEffect(() => {
    startSoftMusic();
    return () => {
      oscillatorsRef.current.forEach(osc => osc.stop());
      audioCtxRef.current?.close();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-6 animate-fadeIn">
      <div className="max-w-lg w-full bg-slate-900 border border-indigo-500/50 rounded-3xl p-10 shadow-[0_0_50px_rgba(79,70,229,0.3)] text-center space-y-8">
        <div className="flex justify-center">
           <div className="w-20 h-20 bg-indigo-600/20 border border-indigo-500 rounded-full flex items-center justify-center animate-pulse">
              <i className="fas fa-moon text-3xl text-indigo-400"></i>
           </div>
        </div>

        <div className="space-y-2">
           <h2 className="text-3xl font-light text-slate-100 uppercase tracking-widest">Protocolo Shutdown</h2>
           <p className="text-indigo-400 font-mono text-sm">HORÁRIO NOMINAL ATINGIDO: {metrics.bedtimeHour}</p>
        </div>

        <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 text-left space-y-4">
           <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Checklist de Manutenção:</h3>
           <ul className="space-y-3">
              <li className="flex items-center gap-3 text-sm text-slate-300">
                 <i className={`fas fa-check-circle ${metrics.medsLog.donaren ? 'text-green-500' : 'text-slate-700'}`}></i>
                 <span>Donaren / Melatonina Administrados</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-slate-300">
                 <i className={`fas fa-check-circle ${metrics.postOpMeds ? 'text-green-500' : 'text-slate-700'}`}></i>
                 <span>Buffer Intestinal (Pozinho)</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-slate-300">
                 <i className={`fas fa-check-circle ${metrics.hydrationLevel >= 4 ? 'text-green-500' : 'text-slate-700'}`}></i>
                 <span>Status H₂O Nominal</span>
              </li>
           </ul>
        </div>

        <div className="flex flex-col gap-4">
          <button 
            onClick={stopSoftMusic}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl transition-all uppercase tracking-widest"
          >
            Confirmar Shutdown e Dormir
          </button>
          <button 
            onClick={onClose}
            className="text-slate-500 text-xs uppercase hover:text-slate-300 transition-colors"
          >
            Adiar 10 minutos (Não recomendado)
          </button>
        </div>
        
        <p className="text-[10px] text-slate-600 italic">
          O som procedural alfa está ativo para reduzir o ruído cognitivo.
        </p>
      </div>
    </div>
  );
};

export default SleepAlarm;
