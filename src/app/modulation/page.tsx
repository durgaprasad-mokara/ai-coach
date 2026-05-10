'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { AppProvider, useApp } from '@/lib/store';
import Navbar from '@/components/Navbar';
import { Mic, TrendingUp, BarChart3, Clock, AlertTriangle } from 'lucide-react';
import { getSpeechEngine } from '@/lib/speechEngine';
import { analyzeVoiceModulation, VoiceModulationResult } from '@/lib/aiEngine';
import ScoreRing from '@/components/ScoreRing';

function ModulationContent() {
  const { addSession } = useApp();
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [result, setResult] = useState<VoiceModulationResult | null>(null);
  const [timer, setTimer] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  // Use refs to always have latest values in callbacks
  const transcriptRef = useRef('');
  const timerValueRef = useRef(0);

  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);

  useEffect(() => {
    timerValueRef.current = timer;
  }, [timer]);

  useEffect(() => {
    return () => {
      getSpeechEngine().stopListening();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handleAnalysis = useCallback((currentTranscript: string, currentTimer: number) => {
    if (!currentTranscript.trim()) return;
    const analysis = analyzeVoiceModulation(currentTranscript, currentTimer);
    setResult(analysis);

    addSession({
      phase: 8,
      date: new Date().toISOString().split('T')[0],
      fluency: analysis.score,
      grammar: analysis.clarity,
      confidence: analysis.pitch,
      pronunciation: analysis.tone,
      bodyLanguage: 70,
      practiceTime: Math.ceil(currentTimer / 60),
    });
  }, [addSession]);

  const toggleListening = () => {
    if (isListening) {
      getSpeechEngine().stopListening();
      setIsListening(false);
      if (timerRef.current) clearInterval(timerRef.current);
      handleAnalysis(transcriptRef.current, timerValueRef.current);
    } else {
      setTranscript('');
      transcriptRef.current = '';
      setResult(null);
      setTimer(0);
      timerValueRef.current = 0;
      setIsListening(true);

      timerRef.current = setInterval(() => {
        setTimer(t => {
          timerValueRef.current = t + 1;
          return t + 1;
        });
      }, 1000);

      getSpeechEngine().startListening(
        (text, _isFinal) => {
          setTranscript(text);
          transcriptRef.current = text;
        },
        (error) => {
          // On error, stop and attempt analysis with what we have
          console.warn('Speech recognition error:', error);
          setIsListening(false);
          if (timerRef.current) clearInterval(timerRef.current);
          handleAnalysis(transcriptRef.current, timerValueRef.current);
        }
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <Navbar title="Voice Modulation" phase={8} />

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        {/* Header Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-4 animate-slide-left">
            <h1 className="text-4xl font-black font-display text-white italic">
              MASTER YOUR <span className="text-orange-500">VOICE.</span>
            </h1>
            <p className="text-gray-400 text-lg leading-relaxed">
              Analyze your pitch, tone, and speaking speed in real-time. Learn to speak with impact and clarity.
            </p>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Clock size={16} className="text-orange-400" />
                {Math.floor(timer / 60)}:{(timer % 60).toString().padStart(2, '0')} Session Time
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <BarChart3 size={16} className="text-orange-400" />
                Real-time Feedback
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center p-8 glass rounded-3xl animate-slide-right relative overflow-hidden">
            {/* Visualizer simulation */}
            <div className="flex items-end gap-1 h-20 mb-8">
              {[...Array(20)].map((_, i) => (
                <div 
                  key={i} 
                  className={`w-1 rounded-full bg-orange-500 transition-all duration-300 ${isListening ? 'animate-waveBar' : 'h-2'}`}
                  style={{ 
                    height: isListening ? `${20 + Math.random() * 60}%` : '8px',
                    animationDelay: `${i * 0.05}s`
                  }} 
                />
              ))}
            </div>

            <button
              onClick={toggleListening}
              className={`w-24 h-24 rounded-full flex items-center justify-center transition-all ${
                isListening 
                  ? 'bg-red-500 shadow-[0_0_50px_rgba(239,68,68,0.4)] animate-pulse' 
                  : 'bg-orange-500 shadow-[0_0_50px_rgba(255,107,0,0.4)] hover:scale-105'
              }`}
            >
              <Mic size={40} className="text-white" />
            </button>
            <p className="mt-4 text-white font-bold tracking-widest uppercase text-xs">
              {isListening ? 'Recording Audio...' : 'Start Voice Test'}
            </p>
          </div>
        </div>

        {/* Live Transcript */}
        {isListening && transcript && (
          <div className="card animate-fade-in border-orange-500/30">
            <h3 className="text-xs font-bold uppercase tracking-widest text-orange-500 mb-3 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              Live Voice Analysis
            </h3>
            <p className="text-xl text-gray-200 italic leading-relaxed">
              &quot;{transcript}&quot;
            </p>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="space-y-8 animate-fade-up">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {/* Overall Score */}
              <div className="md:col-span-1 card flex flex-col items-center justify-center p-8 space-y-4">
                <ScoreRing score={result.score} label="Control" size={130} />
                <div className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase border ${
                  result.speed === 'balanced' ? 'bg-green-500/10 border-green-500/30 text-green-400' : 'bg-red-500/10 border-red-500/30 text-red-400'
                }`}>
                  Pacing: {result.speed}
                </div>
              </div>

              {/* Metric Breakdown */}
              <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-6">
                {[
                  { label: 'Pitch Variation', val: result.pitch, color: 'text-blue-400', bar: 'bg-blue-400' },
                  { label: 'Tone Quality', val: result.tone, color: 'text-violet-400', bar: 'bg-violet-400' },
                  { label: 'Vocal Clarity', val: result.clarity, color: 'text-emerald-400', bar: 'bg-emerald-400' },
                ].map(m => (
                  <div key={m.label} className="card p-6 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">{m.label}</p>
                      <p className={`text-3xl font-black font-display ${m.color}`}>{Math.round(m.val)}%</p>
                    </div>
                    <div className="mt-4 h-2 bg-white/5 rounded-full overflow-hidden">
                      <div className={`h-full ${m.bar} rounded-full`} style={{ width: `${m.val}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Tips & Warnings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="card space-y-4 bg-orange-500/5 border-orange-500/20">
                <h3 className="font-display font-bold text-orange-400 flex items-center gap-2">
                  <TrendingUp size={20} />
                  Voice Improvement Tips
                </h3>
                <ul className="space-y-3">
                  {result.tips.map((tip, i) => (
                    <li key={i} className="flex items-start gap-3 text-gray-300 text-sm">
                      <div className="w-5 h-5 rounded-full bg-orange-500/20 flex items-center justify-center flex-shrink-0 text-orange-500 font-bold text-[10px]">
                        {i + 1}
                      </div>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card space-y-4 border-yellow-500/20 bg-yellow-500/5">
                <h3 className="font-display font-bold text-yellow-500 flex items-center gap-2">
                  <AlertTriangle size={20} />
                  Clarity Alerts
                </h3>
                <div className="space-y-3">
                  {result.clarity < 80 ? (
                    <div className="p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/20 text-yellow-500/80 text-sm">
                      ⚠️ Low clarity detected. Pronounce your consonants more clearly.
                    </div>
                  ) : (
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm">
                      ✅ Your clarity is excellent. Every word was captured perfectly.
                    </div>
                  )}
                  {result.speed !== 'balanced' && (
                    <div className="p-3 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-400 text-sm">
                      🕒 Speed issue: You are speaking {result.speed}. Try to maintain 130 WPM.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ModulationPage() {
  return (
    <AppProvider>
      <ModulationContent />
    </AppProvider>
  );
}
