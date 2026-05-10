'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { AppProvider, useApp } from '@/lib/store';
import Navbar from '@/components/Navbar';
import FeedbackCard from '@/components/FeedbackCard';
import ScoreRing from '@/components/ScoreRing';
import { getSpeechEngine } from '@/lib/speechEngine';
import { generateConversationFeedback, coachQuestions, bodyLanguageTips, scenarioContexts, ScenarioContext } from '@/lib/aiEngine';
import { Mic, MicOff, Video, VideoOff, Globe2, Send, X, Plane, Home, Briefcase, Users, LayoutGrid } from 'lucide-react';

type SessionView = 'conversation' | 'summary';

interface Message {
  role: 'user' | 'coach';
  text: string;
  translation?: string;
  feedback?: ReturnType<typeof generateConversationFeedback>;
  timestamp: Date;
}

function ConversationContent() {
  const { user } = useApp();
  const [cameraOn, setCameraOn] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentHint, setCurrentHint] = useState('');
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedScenario, setSelectedScenario] = useState<ScenarioContext | null>(null);
  const [view, setView] = useState<'selection' | 'conversation' | 'summary'>('selection');
  const [scores, setScores] = useState({ fluency: 0, grammar: 0, confidence: 0, pronunciation: 0, bodyLanguage: 0 });
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const hintTimer = useRef<NodeJS.Timeout | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Start with coach question
  const startScenario = (scenario: ScenarioContext) => {
    setSelectedScenario(scenario);
    setMessages([{
      role: 'coach',
      text: scenario.coachIntro,
      timestamp: new Date(),
    }]);
    setQuestionIdx(0);
    setView('conversation');
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Rotate body language hints during recording
  useEffect(() => {
    if (isRecording) {
      hintTimer.current = setInterval(() => {
        setCurrentHint(bodyLanguageTips[Math.floor(Math.random() * bodyLanguageTips.length)]);
      }, 4000);
      setCurrentHint(bodyLanguageTips[0]);
    } else {
      if (hintTimer.current) clearInterval(hintTimer.current);
      setCurrentHint('');
    }
    return () => { if (hintTimer.current) clearInterval(hintTimer.current); };
  }, [isRecording]);

  const toggleCamera = async () => {
    if (cameraOn) {
      streamRef.current?.getTracks().forEach(t => t.stop());
      if (videoRef.current) videoRef.current.srcObject = null;
      setCameraOn(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
        setCameraOn(true);
      } catch {
        alert('Camera access denied. Please allow camera permission.');
      }
    }
  };

  const startRecording = useCallback(() => {
    setIsRecording(true);
    setTranscript('');
    const engine = getSpeechEngine();
    engine.setLanguage(user.language || 'English');
    engine.startListening(
      (t, _isFinal) => setTranscript(t),
      (_err) => setIsRecording(false)
    );
  }, [user.language]);

  const stopRecording = useCallback(() => {
    setIsRecording(false);
    getSpeechEngine().stopListening();

    if (!transcript.trim()) return;

    const fb = generateConversationFeedback(transcript);

    // Add user message
    const userMsg: Message = {
      role: 'user',
      text: transcript,
      feedback: fb,
      timestamp: new Date(),
    };

    // Add coach response
    const questions = selectedScenario?.questions || coachQuestions;
    const nextQ = questionIdx + 1;
    const coachMsg: Message = {
      role: 'coach',
      text: nextQ < questions.length
        ? questions[nextQ]
        : "That was wonderful! You've making excellent progress. Let's continue — tell me more about your experiences.",
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg, coachMsg]);
    setQuestionIdx(nextQ);

    // Update scores
    setScores(prev => ({
      fluency: Math.max(prev.fluency, fb.score - 5 + Math.random() * 10),
      grammar: Math.max(prev.grammar, fb.score),
      confidence: Math.max(prev.confidence, fb.score - 8 + Math.random() * 15),
      pronunciation: Math.max(prev.pronunciation, fb.score - 3 + Math.random() * 8),
      bodyLanguage: Math.max(prev.bodyLanguage, 50 + Math.random() * 35),
    }));

    setTranscript('');
  }, [transcript, questionIdx, selectedScenario]);

  const endSession = () => setView('summary');

  const overallScore = Math.round(Object.values(scores).reduce((a, b) => a + b, 0) / 5);

  if (view === 'summary') {
    return (
      <div className="min-h-screen bg-[#0a0a0f]">
        <Navbar title="Session Summary" phase={2} />
        <div className="max-w-2xl mx-auto px-4 py-8 space-y-6 animate-fade-in">
          {/* Overall */}
          <div className="card text-center space-y-4">
            <h2 className="font-display text-2xl font-bold text-white">Session Complete! 🎉</h2>
            <ScoreRing score={overallScore} size={120} label="Overall Score" />
            <p className="text-gray-400">
              {overallScore > 70 ? '🌟 Excellent session! Great communication skills!' : '💪 Good effort! Keep practicing to improve!'}
            </p>
          </div>

          {/* Breakdown */}
          <div className="card space-y-4">
            <h3 className="font-display font-bold text-white">Performance Breakdown</h3>
            {Object.entries(scores).map(([key, val]) => (
              <div key={key} className="flex items-center gap-3">
                <span className="text-sm text-gray-400 w-28 capitalize">{key}</span>
                <div className="flex-1 progress-bar">
                  <div className="progress-bar-fill" style={{ width: `${Math.round(val)}%` }} />
                </div>
                <span className="text-sm font-bold text-orange-400 w-12 text-right">{Math.round(val)}</span>
              </div>
            ))}
          </div>

          {/* Tips */}
          <div className="card space-y-3">
            <h3 className="font-display font-bold text-white">💡 Improvement Tips</h3>
            {['Maintain consistent eye contact while speaking', 'Use shorter, clearer sentences', 'Practice breathing techniques for better flow', 'Record yourself and review for self-improvement'].map((tip, i) => (
              <div key={i} className="flex items-start gap-2 text-sm text-gray-400">
                <span className="text-orange-400">→</span> {tip}
              </div>
            ))}
          </div>

          <button onClick={() => setView('selection')}
            className="btn-primary w-full">
            🔄 Start New Session
          </button>
        </div>
      </div>
    );
  }

  if (view === 'selection') {
    return (
      <div className="min-h-screen bg-[#0a0a0f]">
        <Navbar title="Select Scenario" phase={2} />
        <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
          <div className="text-center space-y-4 animate-fade-up">
            <h1 className="text-4xl font-black font-display text-white">REAL-LIFE <span className="text-orange-500">SIMULATIONS.</span></h1>
            <p className="text-gray-400 max-w-xl mx-auto italic">Pick a scenario and practice your communication in a safe, AI-guided environment. Alex will be your partner.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-up d-2">
            {scenarioContexts.map(scenario => (
              <button 
                key={scenario.id} 
                onClick={() => startScenario(scenario)}
                className="card text-left hover:scale-[1.02] transition-transform group relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
                  <span className="text-8xl">{scenario.icon}</span>
                </div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-2xl">
                    {scenario.icon}
                  </div>
                  <h3 className="font-display font-bold text-white text-xl">{scenario.title}</h3>
                </div>
                <p className="text-sm text-gray-500 mb-4 line-clamp-2">{scenario.coachIntro}</p>
                <div className="flex flex-wrap gap-2">
                  {scenario.guidance.slice(0, 2).map((g, i) => (
                    <span key={i} className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded bg-white/5 text-gray-500">
                      {g}
                    </span>
                  ))}
                </div>
              </button>
            ))}
          </div>

          <div className="p-6 card bg-blue-500/5 border-blue-500/20 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400">
              <LayoutGrid size={24} />
            </div>
            <div>
              <h4 className="font-bold text-white mb-0.5">Need custom scenarios?</h4>
              <p className="text-xs text-gray-500">More scenarios like "Coffee Shop", "First Date", and "Doctor Visit" are coming soon!</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex flex-col">
      <Navbar title="AI Conversation" phase={2} />

      <div className="flex-1 max-w-5xl mx-auto w-full px-4 py-4 grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Left: Camera + controls */}
        <div className="lg:col-span-2 space-y-4">
          {/* Camera */}
          <div className="video-container" style={{ aspectRatio: '4/3' }}>
            {cameraOn ? (
              <video ref={videoRef} className="w-full h-full object-cover" muted />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-gray-600">
                <VideoOff size={40} className="mb-2 opacity-30" />
                <p className="text-sm">Camera Off</p>
              </div>
            )}

            {/* Hint overlay */}
            {currentHint && (
              <div className="hint-overlay">
                <div className="hint-chip">{currentHint}</div>
              </div>
            )}

            {/* Recording indicator */}
            {isRecording && (
              <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/60 px-2 py-1 rounded-lg">
                <span className="live-dot" />
                <span className="text-xs text-red-400 font-medium">REC</span>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="card p-4 space-y-3">
            {/* Language */}
            <div className="flex items-center gap-2 flex-wrap">
              <Globe2 size={14} className="text-gray-500" />
              {(['Telugu', 'English', 'Hindi'] as const).map(lang => (
                <span key={lang} className={`lang-badge ${user.language === lang ? 'active' : ''}`}>
                  {lang}
                </span>
              ))}
            </div>

            {/* Camera toggle */}
            <button
              onClick={toggleCamera}
              className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-medium transition-all ${cameraOn ? 'border-blue-500/40 bg-blue-500/10 text-blue-400' : 'border-white/10 bg-white/5 text-gray-400 hover:bg-white/10'}`}
            >
              {cameraOn ? <><Video size={16} /> Camera On</> : <><VideoOff size={16} /> Enable Camera</>}
            </button>

            {/* Mic button */}
            <div className="flex items-center justify-center py-2">
              {!isRecording ? (
                <button id="conv-mic-btn" onClick={startRecording} className="mic-btn">
                  <Mic size={24} className="text-white" />
                </button>
              ) : (
                <button id="conv-stop-btn" onClick={stopRecording} className="mic-btn recording">
                  <MicOff size={24} className="text-white" />
                </button>
              )}
            </div>

            {/* Live transcript */}
            {(isRecording || transcript) && (
              <div className="p-3 rounded-xl bg-white/3 border border-white/8 text-sm text-gray-300">
                {transcript || <span className="text-gray-600 italic">Listening...</span>}
              </div>
            )}

            {/* End session */}
            <button onClick={endSession} className="w-full flex items-center justify-center gap-2 py-2 text-xs text-gray-600 hover:text-red-400 transition-colors">
              <X size={12} /> End Session
            </button>
          </div>
        </div>

        {/* Right: AI Coach + Chat */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          {/* AI Avatar */}
          <div className="card p-4 flex items-center gap-4">
            <div className="relative">
              <div className="w-14 h-14 rounded-2xl gradient-bg flex items-center justify-center text-2xl animate-float">
                🤖
              </div>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-green-500 border-2 border-[#16161f]" />
            </div>
            <div>
              <p className="font-display font-bold text-white">Alex — AI Coach</p>
              <p className="text-xs text-green-400">● Online — Ready to coach you</p>
              <p className="text-xs text-gray-500 mt-0.5">Friendly • Patient • Supportive</p>
            </div>
            <div className="ml-auto">
              <div className="waveform" style={{ height: '30px' }}>
                {[1,2,3,4,5].map(i => <div key={i} className="waveform-bar" style={{ height: '8px' }} />)}
              </div>
            </div>
          </div>

          {/* Chat transcript */}
          <div className="flex-1 transcript-panel" style={{ maxHeight: '400px' }}>
            {messages.map((msg, i) => (
              <div key={i} className={`mb-4 ${msg.role === 'user' ? 'flex justify-end' : ''}`}>
                {msg.role === 'coach' ? (
                  <div className="max-w-[85%]">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xl">🤖</span>
                      <span className="text-xs text-orange-400 font-medium">AI Coach</span>
                    </div>
                    <div className="p-3 rounded-2xl rounded-tl-none bg-white/5 border border-white/8">
                      <p className="text-sm text-gray-200">{msg.text}</p>
                    </div>
                  </div>
                ) : (
                  <div className="max-w-[85%]">
                    <div className="p-3 rounded-2xl rounded-tr-none bg-orange-500/15 border border-orange-500/25">
                      <p className="text-sm text-orange-100">{msg.text}</p>
                    </div>
                    {msg.feedback && msg.feedback.mistakes.length > 0 && (
                      <div className="mt-2 p-2 rounded-xl bg-red-500/8 border border-red-500/15">
                        <p className="text-xs text-red-400 font-medium">Correction: {msg.feedback.correctedSentence}</p>
                      </div>
                    )}
                    {msg.feedback && (
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-xs text-gray-600">{msg.feedback.suggestion}</span>
                        <span className="text-xs font-bold text-orange-400">{msg.feedback.score}/100</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Input row */}
          <div className="card p-3 flex items-center gap-3">
            <input
              type="text"
              placeholder="Type your response or use the mic..."
              className="flex-1 bg-transparent border-none outline-none text-sm text-gray-300 placeholder-gray-600"
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  const val = (e.target as HTMLInputElement).value;
                  if (val.trim()) {
                    const fb = generateConversationFeedback(val);
                    setMessages(prev => [...prev,
                      { role: 'user', text: val, feedback: fb, timestamp: new Date() },
                      { role: 'coach', text: coachQuestions[Math.min(questionIdx + 1, coachQuestions.length - 1)], timestamp: new Date() },
                    ]);
                    (e.target as HTMLInputElement).value = '';
                    setQuestionIdx(i => i + 1);
                  }
                }
              }}
            />
            <Send size={16} className="text-gray-500 cursor-pointer hover:text-orange-400 transition-colors" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ConversationPage() {
  return (
    <AppProvider>
      <ConversationContent />
    </AppProvider>
  );
}
