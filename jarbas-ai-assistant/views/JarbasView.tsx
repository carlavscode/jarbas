
import React, { useState, useEffect, useRef } from 'react';
import { Mic, Send, Volume2, VolumeX, Database, Zap, Download, Wifi, WifiOff, Brain, Trash2, X, Menu, AlertCircle } from 'lucide-react';
import JarbasAvatar from '../services/JarbasAvatar';
import { jarbasCore, UserProfile } from '../services/JarbasEngine';

const JarbasView: React.FC = () => {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLearning, setIsLearning] = useState(false);
  const [showBrain, setShowBrain] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [response, setResponse] = useState('');
  const [profile, setProfile] = useState<UserProfile>(jarbasCore.getProfile());
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [speechError, setSpeechError] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);

  const initSpeech = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'pt-BR';

        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setMessageText(transcript);
          processInput(transcript);
        };

        recognition.onend = () => setIsListening(false);
        recognition.onerror = (event: any) => {
          console.error("Speech Error:", event.error);
          setIsListening(false);
          if (event.error === 'not-allowed') {
            setSpeechError("Acesso ao microfone negado pelo sistema.");
          } else if (event.error === 'network') {
            setSpeechError("Erro de conexão com o serviço de voz.");
          }
        };
        recognitionRef.current = recognition;
      } catch (e) {
        setSpeechError("Falha crítica no sistema de áudio.");
      }
    } else {
      setSpeechError("Voz não suportada neste dispositivo.");
    }
  };

  useEffect(() => {
    initSpeech();
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const speak = (text: string) => {
    if (!voiceEnabled || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    utterance.rate = 1.05;
    utterance.pitch = 0.9;
    
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const processInput = async (input: string) => {
    if (!input.trim() || isProcessing) return;
    setIsProcessing(true);
    setSpeechError(null);
    
    const result = await jarbasCore.processQuery(input);
    
    if (result.learned) {
      setIsLearning(true);
      setTimeout(() => setIsLearning(false), 2000);
    }

    setResponse(result.text);
    setProfile({...jarbasCore.getProfile()});
    setIsProcessing(false);
    speak(result.text);
  };

  const handleSendMessage = () => {
    if (!messageText.trim()) return;
    const query = messageText;
    setMessageText('');
    processInput(query);
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      if (speechError) {
        // Tenta reiniciar o serviço de voz se houver erro
        initSpeech();
        if (speechError && !recognitionRef.current) {
           alert(speechError);
           return;
        }
      }
      setSpeechError(null);
      setIsListening(true);
      try {
        recognitionRef.current?.start();
      } catch (e) {
        setIsListening(false);
        setSpeechError("Ocupado ou indisponível.");
      }
    }
  };

  return (
    <div className="flex w-full h-screen bg-zinc-950 relative overflow-hidden safe-area-inset select-none">
      {/* Overlay de Aprendizado */}
      <div className={`absolute inset-0 transition-all duration-1000 pointer-events-none z-0 ${
        isLearning ? 'bg-amber-400/5' : isListening ? 'bg-blue-600/5' : 'bg-transparent'
      }`}></div>

      {/* Sidebar Mobile / Desktop */}
      <aside className={`fixed lg:relative inset-y-0 left-0 w-72 border-r border-zinc-800/50 p-8 flex flex-col gap-8 z-50 bg-zinc-950/95 backdrop-blur-2xl transition-transform duration-500 ease-in-out ${
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden absolute top-6 right-6 text-zinc-500 active:scale-90 transition-transform">
          <X size={24} />
        </button>

        <div className="flex flex-col gap-1 mt-4 lg:mt-0">
            <h2 className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em]">Córtex Jarbas</h2>
            <div className="h-px w-full bg-gradient-to-r from-zinc-800 to-transparent mt-2"></div>
        </div>

        <div className="space-y-4">
            <div className={`p-4 rounded-2xl border transition-all ${isLearning ? 'border-amber-500 bg-amber-500/10' : 'border-zinc-800 bg-zinc-900/30'}`}>
                <div className="flex items-center gap-3 mb-2">
                    <Brain size={18} className={isLearning ? 'text-amber-400' : 'text-zinc-500'} />
                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Sinapses</p>
                </div>
                <p className="text-xl font-mono font-black text-white">{profile.databaseSize}</p>
            </div>

            <button 
              onClick={() => { setShowBrain(true); setIsSidebarOpen(false); }}
              className="w-full flex items-center justify-between p-4 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-blue-500 active:bg-zinc-800 transition-all"
            >
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-tighter">Memórias</span>
              <Zap size={14} className="text-blue-500" />
            </button>
        </div>

        <div className="mt-auto space-y-4">
            {!isOnline && (
              <div className="flex items-center gap-2 text-red-500 text-[10px] font-black uppercase px-2">
                <WifiOff size={14} /> Modo Offline
              </div>
            )}
            <button onClick={() => jarbasCore.exportMind()} className="w-full text-[10px] font-bold text-zinc-500 hover:text-white flex items-center gap-3 px-2 uppercase tracking-widest transition-colors">
                <Download size={16} /> Exportar IA
            </button>
            <button onClick={() => jarbasCore.clearMind()} className="w-full text-[10px] font-bold text-zinc-800 hover:text-red-500 flex items-center gap-3 px-2 uppercase tracking-widest transition-colors">
                <Trash2 size={16} /> Formatar
            </button>
        </div>
      </aside>

      {/* Overlay Sidebar Mobile */}
      {isSidebarOpen && <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden" onClick={() => setIsSidebarOpen(false)}></div>}

      <div className="flex-1 flex flex-col h-full relative">
        <header className="p-6 flex justify-between items-center z-30">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden w-11 h-11 flex items-center justify-center text-zinc-400 bg-zinc-900/50 rounded-xl border border-zinc-800 active:scale-95 transition-transform">
                <Menu size={22} />
            </button>
            <h1 className="text-xl font-black text-white tracking-tighter flex items-center gap-2">
                JARBAS <span className={`text-[9px] font-black px-2 py-0.5 rounded-full border ${isLearning ? 'bg-amber-500/20 border-amber-500/50 text-amber-500' : 'bg-blue-500/10 border-blue-500/30 text-blue-500'}`}>
                    {isLearning ? 'EVOLVING' : 'CORE'}
                </span>
            </h1>
            <button onClick={() => setVoiceEnabled(!voiceEnabled)} className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-all ${voiceEnabled ? 'bg-blue-600/10 border-blue-500/30 text-blue-400' : 'bg-zinc-900/50 border-zinc-800 text-zinc-600'}`}>
                {voiceEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
            </button>
        </header>

        <main className="flex-1 flex flex-col items-center justify-center p-6 z-20 relative">
            <div className={`transition-all duration-1000 transform ${isLearning ? 'scale-105' : 'scale-95'}`}>
              <JarbasAvatar isSpeaking={isSpeaking || isProcessing} isListening={isListening} />
            </div>
            
            <div className="mt-8 w-full max-w-lg">
                <div className="bg-zinc-900/40 border border-zinc-800/40 rounded-[32px] p-8 backdrop-blur-3xl shadow-2xl relative group overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-blue-600/20"></div>
                    {isListening ? (
                        <div className="flex flex-col items-center gap-4">
                          <div className="flex gap-1.5 h-6 items-end">
                              {[1,2,3,4,5].map(i => <div key={i} className="w-1.5 bg-blue-500 rounded-full animate-pulse" style={{height: `${20 + Math.random()*80}%`, animationDelay: `${i*0.1}s`}}></div>)}
                          </div>
                          <span className="text-[10px] font-black text-blue-500 uppercase tracking-[0.4em] animate-pulse">Escutando...</span>
                        </div>
                    ) : isProcessing ? (
                        <div className="flex flex-col items-center gap-2">
                          <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                          <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Processando</span>
                        </div>
                    ) : (
                        <p className="text-zinc-100 text-md text-center leading-relaxed font-medium px-2">
                            {response || `Olá, Mestre. Como posso evoluir hoje?`}
                        </p>
                    )}
                </div>
                {speechError && (
                  <div className="mt-4 flex items-center justify-center gap-2 text-red-500/80 text-[10px] font-bold uppercase tracking-widest">
                    <AlertCircle size={14} /> {speechError}
                  </div>
                )}
            </div>
        </main>

        <footer className="p-6 z-30 mb-safe">
            <div className="max-w-lg mx-auto bg-zinc-900/80 border border-zinc-800/80 rounded-[28px] p-2 flex items-center gap-2 shadow-2xl backdrop-blur-xl">
                <input 
                  type="text" 
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Comando manual..."
                  className="flex-1 bg-transparent border-none focus:ring-0 text-zinc-100 px-4 text-sm placeholder:text-zinc-600"
                />
                <button onClick={toggleListening} className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all active:scale-90 ${isListening ? 'bg-red-600 text-white shadow-lg shadow-red-600/20' : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'}`}>
                    <Mic size={22} className={isListening ? 'animate-pulse' : ''} />
                </button>
                <button onClick={handleSendMessage} disabled={!messageText.trim()} className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white disabled:opacity-20 active:scale-90 transition-all shadow-lg shadow-blue-600/20">
                    <Send size={22} />
                </button>
            </div>
        </footer>
      </div>

      {showBrain && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/95 backdrop-blur-2xl transition-all">
            <div className="w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-[40px] overflow-hidden flex flex-col max-h-[75vh] shadow-3xl">
                <div className="p-6 border-b border-zinc-800 flex justify-between items-center">
                    <div className="flex flex-col">
                        <h2 className="text-xs font-black text-white uppercase tracking-[0.2em]">Neural Database</h2>
                        <p className="text-[9px] text-zinc-500 font-bold uppercase">Memórias salvas localmente</p>
                    </div>
                    <button onClick={() => setShowBrain(false)} className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400 active:scale-90"><X size={20} /></button>
                </div>
                <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
                    {Object.entries(profile.learnedFacts).length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 opacity-30">
                            <Brain size={40} className="mb-4" />
                            <p className="text-center italic text-sm">Córtex vazio.</p>
                        </div>
                    ) : 
                        Object.entries(profile.learnedFacts).reverse().map(([k, v]) => (
                            <div key={k} className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800/30 group">
                                <p className="text-[9px] text-blue-500 font-black uppercase tracking-widest mb-1">{k}</p>
                                <p className="text-zinc-300 text-sm leading-relaxed">{v}</p>
                            </div>
                        ))
                    }
                </div>
            </div>
        </div>
      )}

      <style>{`
        .mb-safe { margin-bottom: env(safe-area-inset-bottom); }
        .safe-area-inset { 
            padding-top: env(safe-area-inset-top);
            padding-bottom: env(safe-area-inset-bottom);
            padding-left: env(safe-area-inset-left);
            padding-right: env(safe-area-inset-right);
        }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #27272a; border-radius: 10px; }
        input::placeholder { font-weight: 700; text-transform: uppercase; font-size: 10px; letter-spacing: 0.1em; }
      `}</style>
    </div>
  );
};

export default JarbasView;
