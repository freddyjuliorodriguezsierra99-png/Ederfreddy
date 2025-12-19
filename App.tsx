
import React, { useState, useEffect } from 'react';
import { AppState } from './types';
import { GeminiService } from './geminiService';
import Camera from './Camera';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    image: null,
    analysis: null,
    videoUrl: null,
    isAnalyzing: false,
    isAnimating: false,
    error: null,
    animationProgress: ""
  });
  const [showCamera, setShowCamera] = useState(false);

  // Verificar si la API_KEY está cargada (solo para depuración visual)
  const isKeyLoaded = !!process.env.API_KEY && process.env.API_KEY !== "";

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setState(prev => ({ ...prev, image: base64, analysis: null, error: null }));
        analyzeRock(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCapture = (base64: string) => {
    setState(prev => ({ ...prev, image: base64, analysis: null, error: null }));
    setShowCamera(false);
    analyzeRock(base64);
  };

  const analyzeRock = async (imageB64: string) => {
    setState(prev => ({ ...prev, isAnalyzing: true, error: null }));
    try {
      const result = await GeminiService.analyzeRock(imageB64);
      setState(prev => ({ ...prev, analysis: result, isAnalyzing: false }));
    } catch (err: any) {
      console.error("Error completo:", err);
      let errorMsg = "Ocurrió un error al analizar la roca.";
      if (!isKeyLoaded) {
        errorMsg = "SISTEMA: API_KEY no detectada. Por favor, asegúrate de haber hecho REDEPLOY en Vercel.";
      } else if (err.message?.includes("403") || err.message?.includes("API key")) {
        errorMsg = "La API_KEY configurada no es válida o no tiene permisos.";
      }
      setState(prev => ({ ...prev, isAnalyzing: false, error: errorMsg }));
    }
  };

  const reset = () => {
    setState({
      image: null,
      analysis: null,
      videoUrl: null,
      isAnalyzing: false,
      isAnimating: false,
      error: null,
      animationProgress: ""
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-900 font-sans">
      <header className="bg-slate-900 text-white p-4 sticky top-0 z-30 flex items-center justify-between shadow-xl">
        <div className="flex items-center gap-3">
          <div className="bg-amber-500 w-9 h-9 rounded-xl flex items-center justify-center font-black text-slate-900 shadow-inner">U</div>
          <div>
            <h1 className="text-sm font-black uppercase tracking-tighter leading-none">Undac Rocas</h1>
            <p className="text-[7px] text-amber-500 font-bold uppercase tracking-[0.2em] mt-1">Ingeniería Geológica</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {!isKeyLoaded && (
            <span className="bg-red-500/20 text-red-400 text-[8px] px-2 py-1 rounded-full font-bold animate-pulse">SIN API KEY</span>
          )}
          <button onClick={reset} className="text-[10px] font-black opacity-40 uppercase tracking-widest hover:opacity-100 transition-opacity">Reset</button>
        </div>
      </header>

      <main className="flex-1 p-5 max-w-md mx-auto w-full space-y-6">
        {state.error && (
          <div className="bg-red-50 border border-red-100 text-red-700 p-4 rounded-3xl text-[10px] font-bold uppercase tracking-wide flex gap-3 items-center animate-in fade-in zoom-in duration-300">
            <div className="bg-red-500 text-white w-6 h-6 rounded-full flex items-center justify-center shrink-0">!</div>
            <p>{state.error}</p>
          </div>
        )}

        {!state.image ? (
          <div className="py-16 text-center space-y-12">
            <div className="relative inline-block">
              <div className="absolute inset-0 bg-amber-500/20 blur-3xl rounded-full"></div>
              <div className="bg-white w-32 h-32 rounded-[2.5rem] mx-auto shadow-2xl flex items-center justify-center border-4 border-slate-50 relative">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-14 w-14 text-slate-200" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4 5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-1.586a1 1 0 01-.707-.293l-1.121-1.121A2 2 0 0011.172 3H8.828a2 2 0 00-1.414.586L6.293 4.707A1 1 0 015.586 5H4zm6 9a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                 </svg>
              </div>
            </div>
            
            <div className="space-y-3">
              <h2 className="text-3xl font-black uppercase tracking-tighter text-slate-900">Geología IA</h2>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.3em]">Pasco - Perú</p>
            </div>

            <div className="grid gap-4 px-4">
              <button onClick={() => setShowCamera(true)} className="bg-slate-900 text-white py-6 rounded-3xl font-black text-[11px] uppercase tracking-[0.2em] shadow-2xl active:scale-95 transition-all">
                Tomar Fotografía
              </button>
              <label className="bg-white border-2 border-slate-200 py-6 rounded-3xl font-black text-[11px] uppercase tracking-[0.2em] text-slate-400 flex items-center justify-center cursor-pointer shadow-sm active:scale-95 transition-all">
                Subir de Galería
                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
              </label>
            </div>
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-500">
            <div className="aspect-square rounded-[3rem] overflow-hidden shadow-2xl border-4 border-white relative group">
              <img src={state.image} className="w-full h-full object-cover" alt="Captured rock" />
              {state.isAnalyzing && (
                <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-md flex items-center justify-center">
                  <div className="text-center space-y-4 p-8">
                    <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                    <div>
                      <p className="text-white font-black text-[10px] uppercase tracking-[0.3em]">Procesando Minerales</p>
                      <p className="text-amber-500/60 text-[8px] font-bold uppercase mt-2">IA Geológica Activa</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {state.analysis && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="bg-white p-7 rounded-[2.5rem] shadow-xl border border-slate-100 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-6 opacity-5">
                    <svg className="w-20 h-20" viewBox="0 0 20 20" fill="currentColor"><path d="M13 7H7v6h6V7z" /><path fillRule="evenodd" d="M7 2a1 1 0 012 0v1h2V2a1 1 0 112 0v1h2a2 2 0 012 2v2h1a1 1 0 110 2h-1v2h1a1 1 0 110 2h-1v2a2 2 0 01-2 2h-2v1a1 1 0 11-2 0v-1H9v1a1 1 0 11-2 0v-1H5a2 2 0 01-2-2v-2H2a1 1 0 110-2h1V9H2a1 1 0 010-2h1V5a2 2 0 012-2h2V2zM5 5v10h10V5H5z" clipRule="evenodd" /></svg>
                  </div>
                  <h2 className="text-3xl font-black uppercase tracking-tighter leading-none text-slate-900">{state.analysis.name}</h2>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="bg-amber-500 text-slate-900 font-black text-[9px] px-3 py-1 rounded-full uppercase tracking-widest">{state.analysis.type}</span>
                  </div>
                  
                  <div className="mt-8 grid grid-cols-2 gap-3">
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Textura</p>
                      <p className="text-[11px] font-bold text-slate-700">{state.analysis.texture}</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Composición</p>
                      <p className="text-[11px] font-bold text-slate-700">{state.analysis.composition}</p>
                    </div>
                  </div>

                  <div className="mt-6 space-y-2">
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest px-1">Características Clave</p>
                    <div className="flex flex-wrap gap-1.5">
                      {state.analysis.characteristics.map((c, i) => (
                        <span key={i} className="bg-white border border-slate-200 px-3 py-1.5 rounded-xl text-[10px] font-bold text-slate-600 shadow-sm">{c}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900 text-white p-7 rounded-[2.5rem] shadow-2xl relative">
                  <div className="absolute top-4 left-7 w-6 h-1 bg-amber-500 rounded-full opacity-50"></div>
                  <h3 className="text-amber-500 text-[9px] font-black uppercase tracking-[0.3em] mb-3">Génesis Geológica</h3>
                  <p className="text-[12px] font-medium leading-relaxed italic opacity-90">
                    "{state.analysis.geologicalContext}"
                  </p>
                </div>

                <button onClick={reset} className="w-full text-center py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] hover:text-slate-900 transition-colors">Analizar otra muestra</button>
              </div>
            )}
          </div>
        )}
      </main>

      {showCamera && <Camera onCapture={handleCapture} onClose={() => setShowCamera(false)} />}
      
      <footer className="p-6 text-center">
        <p className="text-[8px] font-black text-slate-300 uppercase tracking-[0.5em]">Undac Pasco • Facultad de Ingeniería</p>
      </footer>
    </div>
  );
};

export default App;
