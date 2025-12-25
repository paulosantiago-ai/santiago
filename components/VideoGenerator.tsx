
import React, { useState, useEffect, useRef } from 'react';
import { generateVideoVeo, pollVideoOperation } from '../services/geminiService';

const VideoGenerator: React.FC = () => {
  const [hasKey, setHasKey] = useState<boolean | null>(null);
  const [prompt, setPrompt] = useState('');
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [isGenerating, setIsGenerating] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [renderProgress, setRenderProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    checkKeyStatus();
  }, []);

  const checkKeyStatus = async () => {
    const status = await (window as any).aistudio.hasSelectedApiKey();
    setHasKey(status);
  };

  const handleSelectKey = async () => {
    await (window as any).aistudio.openSelectKey();
    setHasKey(true); // Assume sucesso conforme diretrizes de race condition
    setError(null);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setMimeType(file.type);
      const reader = new FileReader();
      reader.onloadend = () => {
        setSourceImage(reader.result as string);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim() && !sourceImage) return;

    try {
      setIsGenerating(true);
      setError(null);
      setRenderProgress(5);
      setStatusMessage('Validando credenciais Veo...');
      
      const base64Data = sourceImage ? sourceImage.split(',')[1] : undefined;
      let operation;

      try {
        operation = await generateVideoVeo(prompt, base64Data, mimeType, aspectRatio);
      } catch (err: any) {
        // Tratamento específico para 404 (Requested entity was not found)
        if (err.message?.includes("Requested entity was not found") || err.status === "NOT_FOUND") {
          setError("Acesso negado: O modelo Veo 3.1 exige uma API Key de um projeto Google Cloud com faturamento ativo.");
          await (window as any).aistudio.openSelectKey();
          setIsGenerating(false);
          return;
        }
        throw err;
      }

      while (!operation.done) {
        await new Promise(r => setTimeout(r, 8000));
        setRenderProgress(p => Math.min(95, p + 5));
        setStatusMessage('Renderizando vetores neurais...');
        operation = await pollVideoOperation(operation);
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (downloadLink) {
        setStatusMessage('Sintetização concluída. Baixando MP4...');
        const res = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
        const videoBlob = await res.blob();
        setVideoUrl(URL.createObjectURL(videoBlob));
        setRenderProgress(100);
      } else {
        throw new Error("Payload de vídeo não detectado na resposta.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Falha técnica na geração. Verifique os logs do console.");
      setStatusMessage('ERRO NO SISTEMA');
    } finally {
      setIsGenerating(false);
    }
  };

  // UI de Seleção de Chave Obrigatória
  if (hasKey === false) {
    return (
      <div className="bg-slate-900/80 p-10 rounded-[2.5rem] border border-orange-500/20 shadow-2xl text-center space-y-6 animate-fadeIn">
        <div className="w-20 h-20 bg-orange-600/10 rounded-3xl flex items-center justify-center text-orange-500 mx-auto border border-orange-500/20">
           <i className="fas fa-key text-3xl"></i>
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-black text-white uppercase tracking-widest">Configuração Necessária</h3>
          <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto font-light">
            O Laboratório de Vídeo utiliza a engine <b>Veo 3.1 Fast</b>, que exige uma API Key vinculada a um projeto faturado no Google Cloud.
          </p>
        </div>
        <div className="flex flex-col gap-4">
          <button 
            onClick={handleSelectKey}
            className="w-full h-14 bg-orange-600 hover:bg-orange-700 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all shadow-xl active:scale-95"
          >
            Selecionar API Key Paga
          </button>
          <a 
            href="https://ai.google.dev/gemini-api/docs/billing" 
            target="_blank" 
            className="text-[10px] text-slate-500 uppercase underline tracking-widest hover:text-orange-400"
          >
            Documentação de Faturamento
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn pb-32">
      <div className="bg-slate-900/60 p-6 rounded-[2.5rem] border border-white/5 shadow-2xl space-y-6">
        <div className="flex items-center justify-between border-b border-white/5 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-600/20 flex items-center justify-center text-orange-400">
              <i className="fas fa-clapperboard"></i>
            </div>
            <div>
              <h3 className="text-sm font-black uppercase tracking-widest text-white">Laboratório de Vídeo</h3>
              <p className="text-[8px] text-slate-500 font-mono italic uppercase tracking-widest">Veo 3.1 Fast // Pro Engine</p>
            </div>
          </div>
          <button 
            onClick={handleSelectKey}
            className="text-[8px] font-black uppercase tracking-widest text-slate-600 hover:text-orange-400 transition-colors"
          >
            <i className="fas fa-key mr-1"></i> Alterar Chave
          </button>
        </div>

        <div className="space-y-5">
          <div 
            onClick={() => !isGenerating && fileInputRef.current?.click()}
            className={`w-full aspect-video rounded-3xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden bg-slate-950/40 relative ${
              sourceImage ? 'border-orange-500/30' : 'border-slate-800 hover:border-orange-500/20'
            }`}
          >
            {sourceImage ? (
              <img src={sourceImage} alt="Referência" className="w-full h-full object-cover" />
            ) : (
              <div className="text-center p-8">
                <i className="fas fa-image text-3xl text-slate-700 mb-3"></i>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Referência de Frame Inicial</p>
                <p className="text-[8px] text-slate-600 mt-2">Clique para carregar uma imagem para animar com IA.</p>
              </div>
            )}
            <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handleImageUpload} />
            {sourceImage && !isGenerating && (
              <button 
                onClick={(e) => { e.stopPropagation(); setSourceImage(null); }}
                className="absolute top-4 right-4 w-8 h-8 bg-black/60 rounded-full flex items-center justify-center text-white"
              >
                <i className="fas fa-times"></i>
              </button>
            )}
          </div>

          <div className="space-y-2">
            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Diretriz de Movimento (Prompt)</span>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ex: Uma câmera cinemática orbitando o objeto com iluminação neon dramática..."
              className="w-full h-24 bg-slate-950 border border-white/5 rounded-2xl p-4 text-xs text-slate-200 resize-none focus:outline-none focus:ring-1 focus:ring-orange-500 font-light"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
             <button 
               onClick={() => setAspectRatio('16:9')} 
               className={`py-3.5 rounded-xl text-[10px] font-black border transition-all flex items-center justify-center gap-2 ${
                 aspectRatio === '16:9' ? 'bg-orange-600 text-white border-orange-500 shadow-lg' : 'bg-slate-950 text-slate-600 border-white/5'
               }`}
             >
               <i className="fas fa-desktop"></i> 16:9 Landscape
             </button>
             <button 
               onClick={() => setAspectRatio('9:16')} 
               className={`py-3.5 rounded-xl text-[10px] font-black border transition-all flex items-center justify-center gap-2 ${
                 aspectRatio === '9:16' ? 'bg-orange-600 text-white border-orange-500 shadow-lg' : 'bg-slate-950 text-slate-600 border-white/5'
               }`}
             >
               <i className="fas fa-mobile-screen"></i> 9:16 Portrait
             </button>
          </div>

          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl space-y-2">
              <p className="text-red-500 text-[10px] font-mono uppercase leading-relaxed">{error}</p>
              {error.includes("Acesso negado") && (
                <button onClick={handleSelectKey} className="text-[8px] font-black text-white bg-red-600 px-3 py-1 rounded uppercase">Selecionar Nova Chave</button>
              )}
            </div>
          )}

          <button
            onClick={handleGenerate}
            disabled={isGenerating || (!sourceImage && !prompt.trim())}
            className={`w-full h-14 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] transition-all flex items-center justify-center gap-3 shadow-xl ${
              isGenerating ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-orange-600 hover:bg-orange-700 text-white shadow-orange-900/20 active:scale-95'
            }`}
          >
            {isGenerating ? <i className="fas fa-sync fa-spin"></i> : <i className="fas fa-sparkles"></i>}
            {isGenerating ? 'Processando Sequência Veo...' : 'Sintetizar Vídeo'}
          </button>
        </div>
      </div>

      <div className="bg-slate-950 rounded-[2.5rem] border border-white/5 flex flex-col min-h-[400px] relative overflow-hidden shadow-inner">
        {isGenerating && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-8 bg-slate-950/90 backdrop-blur-xl text-center">
             <div className="w-16 h-16 border-4 border-orange-500/10 border-t-orange-500 rounded-full animate-spin mb-6"></div>
             <p className="text-xs font-bold text-white uppercase tracking-widest mb-2 animate-pulse">{statusMessage}</p>
             <div className="w-48 h-1 bg-slate-900 rounded-full mt-4 overflow-hidden">
                <div className="h-full bg-orange-500 transition-all duration-500" style={{ width: `${renderProgress}%` }}></div>
             </div>
             <p className="text-[8px] text-slate-500 mt-6 max-w-xs leading-relaxed font-mono uppercase italic">Este processo pode levar de 1 a 3 minutos dependendo da carga do cluster Google.</p>
          </div>
        )}

        {videoUrl ? (
          <div className="flex-1 flex flex-col animate-fadeIn">
            <div className="flex-1 p-4 flex items-center justify-center bg-black/60">
               <video 
                 src={videoUrl} 
                 controls 
                 autoPlay 
                 loop 
                 className={`max-w-full max-h-[600px] rounded-2xl shadow-2xl border border-white/10 ${aspectRatio === '16:9' ? 'aspect-video' : 'aspect-[9/16]'}`} 
               />
            </div>
            <div className="p-5 border-t border-white/5 flex justify-between items-center bg-slate-900/40">
               <div>
                  <h4 className="text-[10px] font-black text-white uppercase tracking-widest">Simulação Finalizada</h4>
                  <p className="text-[8px] text-slate-500 font-mono uppercase tracking-widest">Format: MP4 // Codec: H.264</p>
               </div>
               <a 
                 href={videoUrl} 
                 download={`santiago_veo_${Date.now()}.mp4`}
                 className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg active:scale-90 transition-all flex items-center gap-2"
               >
                 <i className="fas fa-download"></i> Baixar
               </a>
            </div>
          </div>
        ) : !isGenerating && (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-700 opacity-20 p-12 text-center">
             <i className="fas fa-clapperboard text-6xl mb-6"></i>
             <p className="text-[10px] font-black uppercase tracking-[0.4em]">Matrix de Visualização: Idle</p>
             <p className="text-[8px] mt-2 italic">Pronto para processar frames de alta fidelidade.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoGenerator;
