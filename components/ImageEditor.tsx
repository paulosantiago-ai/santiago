
import React, { useState, useRef } from 'react';
import { processDesignImage } from '../services/geminiService';

const ImageEditor: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('');
  const [prompt, setPrompt] = useState('');
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setMimeType(file.type);
      const reader = new FileReader();
      reader.onloadend = () => {
        setOriginalImage(reader.result as string);
        setEditedImage(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProcessImage = async () => {
    if (!prompt.trim() && !originalImage) return;

    setIsProcessing(true);
    setError(null);

    try {
      const base64Data = originalImage ? originalImage.split(',')[1] : undefined;
      const result = await processDesignImage(
        prompt, 
        base64Data, 
        mimeType
      );
      setEditedImage(result);
    } catch (err: any) {
      setError(err.message || "Erro no processamento. Verifique sua chave de API.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-32">
      <div className="bg-slate-900/60 p-6 rounded-[2.5rem] border border-white/5 shadow-2xl space-y-6">
        <div className="flex items-center gap-3 border-b border-white/5 pb-4">
          <div className="w-10 h-10 rounded-xl bg-sky-500/20 flex items-center justify-center text-sky-400">
            <i className="fas fa-palette"></i>
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest text-white">Laboratório de Design</h3>
            <p className="text-[8px] text-slate-500 font-mono italic">ENGINE: GEMINI-2.5-FLASH-IMAGE</p>
          </div>
        </div>

        <div className="space-y-5">
          {/* Upload de Referência */}
          <div 
            onClick={() => !isProcessing && fileInputRef.current?.click()}
            className={`w-full aspect-video rounded-3xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden bg-slate-950/40 relative ${
              originalImage ? 'border-sky-500/30' : 'border-slate-800 hover:border-sky-500/20'
            }`}
          >
            {originalImage ? (
              <img src={originalImage} alt="Original" className="w-full h-full object-contain" />
            ) : (
              <div className="text-center p-8">
                <i className="fas fa-image text-3xl text-slate-700 mb-3"></i>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Anexar Referência (Opcional)</p>
                <p className="text-[8px] text-slate-600 mt-2">Arraste uma imagem para editar ou deixe vazio para gerar do zero.</p>
              </div>
            )}
            <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handleImageUpload} />
          </div>

          {/* Prompt */}
          <div className="space-y-2">
            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Prompt Criativo</span>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Descreva a imagem ou as alterações desejadas..."
              className="w-full h-24 bg-slate-950 border border-white/5 rounded-2xl p-4 text-xs text-slate-200 resize-none focus:outline-none focus:ring-1 focus:ring-sky-500"
            />
          </div>

          {error && <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-[10px] font-mono uppercase">{error}</div>}

          <button
            onClick={handleProcessImage}
            disabled={isProcessing || (!originalImage && !prompt.trim())}
            className={`w-full h-14 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] transition-all flex items-center justify-center gap-3 shadow-xl ${
              isProcessing ? 'bg-slate-800 text-slate-500' : 'bg-sky-600 hover:bg-sky-700 text-white shadow-sky-900/20'
            }`}
          >
            {isProcessing ? <i className="fas fa-sync fa-spin"></i> : <i className="fas fa-sparkles"></i>}
            {isProcessing ? 'Sintetizando Imagem...' : 'Gerar / Editar'}
          </button>
        </div>
      </div>

      {/* Visualização do Resultado */}
      <div className="bg-slate-950 rounded-[2.5rem] border border-white/5 flex flex-col min-h-[400px] relative overflow-hidden shadow-inner">
        {isProcessing && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-8 bg-slate-950/80 backdrop-blur-xl">
             <div className="w-16 h-16 border-4 border-sky-500/10 border-t-sky-500 rounded-full animate-spin mb-4"></div>
             <p className="text-[10px] font-mono text-sky-400 uppercase tracking-widest animate-pulse">Processando Matriz Visual...</p>
          </div>
        )}

        {editedImage ? (
          <div className="flex-1 flex flex-col animate-fadeIn">
            <div className="flex-1 p-4 flex items-center justify-center bg-black/40">
               <img src={editedImage} alt="Resultado" className="max-w-full max-h-[600px] rounded-2xl shadow-2xl border border-white/10" />
            </div>
            <div className="p-5 border-t border-white/5 flex justify-between items-center bg-slate-900/30">
               <div>
                  <h4 className="text-[10px] font-black text-white uppercase tracking-widest">Render Final</h4>
                  <p className="text-[8px] text-slate-500 font-mono">MODELO: GEMINI-2.5-FLASH-IMAGE</p>
               </div>
               <a 
                 href={editedImage} 
                 download={`santiago_design_${Date.now()}.png`}
                 className="px-6 py-2 bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg active:scale-90 transition-all"
               >
                 Salvar
               </a>
            </div>
          </div>
        ) : !isProcessing && (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-700 opacity-20 p-12 text-center">
             <i className="fas fa-wand-magic-sparkles text-6xl mb-4"></i>
             <p className="text-[10px] font-black uppercase tracking-[0.3em]">Canvas de Visualização</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageEditor;
