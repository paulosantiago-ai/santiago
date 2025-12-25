
import React, { useState, useRef, useEffect } from 'react';
import { getMentorResponse, generateTTS, transcribeAudio } from '../services/geminiService';
// Fix: Aliased Blob from @google/genai to GenAIBlob to prevent collision with browser's built-in Blob
import { GoogleGenAI, Modality, LiveServerMessage, Blob as GenAIBlob } from '@google/genai';

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function decodeAudioDataCustom(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

// Fix: Updated return type to use the GenAIBlob alias
function createAudioBlob(data: Float32Array): GenAIBlob {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
}

const AIMentor: React.FC = () => {
  const [messages, setMessages] = useState<{role: string, parts: {text: string}[], grounding?: any[]}[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [useThinking, setUseThinking] = useState(false);
  const [useSearch, setUseSearch] = useState(true);
  const [selectedMedia, setSelectedMedia] = useState<{data: string, type: string, mime: string} | null>(null);
  const [isLiveActive, setIsLiveActive] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [liveTranscription, setLiveTranscription] = useState({ user: '', model: '' });

  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isTyping, liveTranscription]);

  const speakMessage = async (text: string) => {
    try {
      const base64Audio = await generateTTS(text);
      if (base64Audio) {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        const audioBuffer = await decodeAudioDataCustom(decode(base64Audio), audioCtx, 24000, 1);
        const source = audioCtx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioCtx.destination);
        source.start();
      }
    } catch (err) {
      console.error("TTS Error:", err);
    }
  };

  const handleTranscribe = async () => {
    setIsTranscribing(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      // Fix: Chunks now refer to the built-in browser Blob type since @google/genai's Blob is aliased
      const chunks: Blob[] = [];
      
      mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
      mediaRecorder.onstop = async () => {
        // Fix: Successfully uses browser's Blob constructor
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64 = (reader.result as string).split(',')[1];
          const text = await transcribeAudio(base64, 'audio/webm');
          if (text) setInput(prev => prev + (prev ? ' ' : '') + text);
          setIsTranscribing(false);
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach(t => t.stop());
      };
      
      mediaRecorder.start();
      setTimeout(() => mediaRecorder.stop(), 4000); // Grava 4 segundos
    } catch (err) {
      console.error("Transcription Error:", err);
      setIsTranscribing(false);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() && !selectedMedia || isTyping) return;
    
    if (useThinking) {
      const hasKey = await (window as any).aistudio.hasSelectedApiKey();
      if (!hasKey) await (window as any).aistudio.openSelectKey();
    }

    const currentInput = input;
    const currentMedia = selectedMedia;
    const userMsg = { role: 'user', parts: [{ text: currentInput || `[Análise de ${currentMedia?.type}]` }] };
    
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setSelectedMedia(null);
    setIsTyping(true);

    try {
      let mediaPart;
      if (currentMedia) {
        mediaPart = { inlineData: { data: currentMedia.data, mimeType: currentMedia.mime } };
      }
      
      const history = messages.map(m => ({ role: m.role, parts: m.parts }));
      const response = await getMentorResponse(currentInput, history, useThinking, useSearch, mediaPart);
      setMessages(prev => [...prev, { 
        role: 'model', 
        parts: [{ text: response.text }], 
        grounding: response.grounding 
      }]);
    } catch (e: any) {
      setMessages(prev => [...prev, { role: 'model', parts: [{ text: "Erro de modulação. Verifique conexão/chave." }] }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const type = file.type.startsWith('video') ? 'Video' : 'Imagem';
        setSelectedMedia({ 
          data: (reader.result as string).split(',')[1], 
          type, 
          mime: file.type 
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const startLiveSession = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      inputAudioContextRef.current = inputCtx;
      outputAudioContextRef.current = outputCtx;
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: 'Mentor Estratégico. Direto e técnico.',
        },
        callbacks: {
          onopen: () => {
            setIsLiveActive(true);
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              sessionPromise.then(s => s.sendRealtimeInput({ media: createAudioBlob(inputData) }));
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
          },
          onmessage: async (m) => {
            const audio = m.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audio) {
              const buf = await decodeAudioDataCustom(decode(audio), outputCtx, 24000, 1);
              const src = outputCtx.createBufferSource();
              src.buffer = buf;
              src.connect(outputCtx.destination);
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
              src.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buf.duration;
            }
          },
          onerror: () => setIsLiveActive(false),
          onclose: () => setIsLiveActive(false)
        }
      });
      sessionPromiseRef.current = sessionPromise;
    } catch (err) { setIsLiveActive(false); }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-10rem)] bg-slate-900/40 rounded-[2.5rem] border border-white/5 shadow-2xl overflow-hidden relative backdrop-blur-md">
      <div className="bg-slate-950/80 px-6 py-4 border-b border-white/5 flex items-center justify-between gap-4 shrink-0 z-10">
         <div className="flex items-center gap-4">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all relative ${isLiveActive ? 'bg-blue-600 border-blue-400 animate-light-pulse' : 'bg-slate-900 border border-white/5 text-blue-500'}`}>
               {isLiveActive && <div className="absolute inset-0 rounded-2xl bg-blue-400/20 animate-ping pointer-events-none"></div>}
               <i className={`fas ${isLiveActive ? 'fa-volume-high text-white' : 'fa-robot'}`}></i>
            </div>
            <div>
               <h3 className="text-xs font-black text-white uppercase tracking-widest leading-none mb-1">IA Strategic Mentor</h3>
               <span className="text-[8px] font-mono text-slate-500 uppercase tracking-widest">GEMINI_3_PRO_CORE</span>
            </div>
         </div>
         <div className="flex items-center gap-2">
            <button onClick={() => setUseSearch(!useSearch)} className={`h-8 px-3 rounded-lg text-[8px] font-black border transition-all ${useSearch ? 'bg-emerald-600 text-white border-emerald-500' : 'bg-slate-900 text-slate-600 border-white/5'}`}>SEARCH</button>
            <button onClick={() => setUseThinking(!useThinking)} className={`h-8 px-3 rounded-lg text-[8px] font-black border transition-all ${useThinking ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-slate-900 text-slate-600 border-white/5'}`}>THINK</button>
            <button onClick={isLiveActive ? () => setIsLiveActive(false) : startLiveSession} className={`h-8 px-3 rounded-lg text-[8px] font-black border transition-all ${isLiveActive ? 'bg-red-600 text-white' : 'bg-blue-600 text-white'}`}><i className="fas fa-microphone"></i></button>
         </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 custom-scroll">
        {messages.map((m, i) => (
          <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
            <div className={`max-w-[90%] p-4 rounded-2xl border shadow-lg ${m.role === 'user' ? 'bg-blue-600 border-blue-500 text-white rounded-tr-none' : 'bg-slate-950/80 border-white/5 text-slate-300 rounded-tl-none font-light'}`}>
              <div className="text-xs whitespace-pre-wrap">{m.parts[0].text}</div>
              {m.role === 'model' && (
                <button onClick={() => speakMessage(m.parts[0].text)} className="mt-3 text-blue-400 hover:text-blue-300 transition-colors text-[10px] flex items-center gap-2 font-black uppercase">
                   <i className="fas fa-volume-up"></i> Ouvir Resposta
                </button>
              )}
            </div>
          </div>
        ))}
        {isTyping && <div className="text-[8px] text-slate-500 font-mono animate-pulse uppercase tracking-widest">Sintetizando resposta neural...</div>}
      </div>

      <div className="p-4 bg-slate-950/90 border-t border-white/5">
        {selectedMedia && (
          <div className="mb-3 flex items-center gap-2 bg-slate-900 p-2 rounded-xl border border-blue-500/20 w-fit animate-slide-up">
             <div className="w-8 h-8 rounded bg-blue-600/20 flex items-center justify-center text-blue-400 text-[10px]"><i className={selectedMedia.type === 'Video' ? 'fas fa-video' : 'fas fa-image'}></i></div>
             <span className="text-[10px] text-slate-300 uppercase font-bold">{selectedMedia.type} Carregado</span>
             <button onClick={() => setSelectedMedia(null)} className="text-red-500 ml-2"><i className="fas fa-times"></i></button>
          </div>
        )}
        <div className="flex gap-2 items-center">
          <button onClick={() => fileInputRef.current?.click()} className="w-10 h-10 rounded-xl bg-slate-900 border border-white/5 text-slate-500 flex items-center justify-center"><i className="fas fa-paperclip"></i></button>
          <input type="file" ref={fileInputRef} hidden accept="image/*,video/mp4" onChange={handleFileUpload} />
          <input type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && sendMessage()} placeholder="Comando estratégico..." className="flex-1 h-10 bg-slate-900 border border-white/5 rounded-xl px-4 text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 text-xs" />
          <button onClick={handleTranscribe} className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${isTranscribing ? 'bg-red-600 text-white animate-pulse' : 'bg-slate-800 text-slate-400'}`}><i className="fas fa-microphone-lines"></i></button>
          <button onClick={sendMessage} disabled={isTyping} className="w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center active:scale-90"><i className="fas fa-paper-plane"></i></button>
        </div>
      </div>
    </div>
  );
};

export default AIMentor;
