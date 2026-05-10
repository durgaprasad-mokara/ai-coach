'use client';

import { useState, useCallback, useRef } from 'react';
import { AppProvider, useApp } from '@/lib/store';
import Navbar from '@/components/Navbar';
import FeedbackCard from '@/components/FeedbackCard';
import ScoreRing from '@/components/ScoreRing';
import LiveTranscript from '@/components/LiveTranscript';
import { getSpeechEngine } from '@/lib/speechEngine';
import { analyzePresentationText } from '@/lib/aiEngine';
import { Mic, MicOff, RefreshCw, Shuffle } from 'lucide-react';

const practiceTopics = [
  'Tell us about yourself',
  'What are your career goals for the next 5 years?',
  'Describe a challenge you overcame',
  'Why should we hire you?',
  'Share your greatest achievement',
  'How do you handle pressure and deadlines?',
  'Tell us about your strengths and weaknesses',
  'Describe a time you showed leadership',
];

type View = 'ready' | 'presenting' | 'result';

function PresentationContent() {
  const { user } = useApp();
  const [view, setView] = useState<View>('ready');
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [currentWord, setCurrentWord] = useState('');
  const [analysis, setAnalysis] = useState<ReturnType<typeof analyzePresentationText> | null>(null);
  const [topic, setTopic] = useState(practiceTopics[0]);
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const transcriptRef = useRef('');

  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);

  const startPresentation = useCallback(() => {
    setView('presenting');
    setTranscript('');
    setIsRecording(true);
    setElapsed(0);

    timerRef.current = setInterval(() => setElapsed(t => t + 1), 1000);

    const engine = getSpeechEngine();
    engine.setLanguage(user.language || 'English');
    engine.startListening(
      (t, _isFinal) => {
        setTranscript(t);
        transcriptRef.current = t;
        const words = t.split(' ');
        setCurrentWord(words[words.length - 1] || '');
      },
      (_err) => setIsRecording(false)
    );
  }, [user.language]);

  const { addSession } = useApp();
  const stopPresentation = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsRecording(false);
    getSpeechEngine().stopListening();

    const currentTranscript = transcriptRef.current;
    if (currentTranscript.trim()) {
      const result = analyzePresentationText(currentTranscript);
      setAnalysis(result);

      addSession({
        phase: 2,
        date: new Date().toISOString().split('T')[0],
        fluency: result.fluency,
        grammar: result.grammar,
        confidence: result.confidence,
        pronunciation: result.fluency,
        bodyLanguage: 75,
        practiceTime: Math.ceil(elapsed / 60) || 1,
      });
    }
    setView('result');
  }, [elapsed, addSession]);

  const reset = () => {
    setView('ready');
    setTranscript('');
    setAnalysis(null);
    setElapsed(0);
  };

  const formatTime = (s: number) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  const randomTopic = () => setTopic(practiceTopics[Math.floor(Math.random() * practiceTopics.length)]);

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <Navbar title="Presentation Mode" phase={2} />

      <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">

        {/* ===== READY STATE ===== */}
        {view === 'ready' && (
          <div className="space-y-5 animate-fade-in">
            {/* Header */}
            <div className="card text-center space-y-2">
              <div className="w-16 h-16 rounded-2xl gradient-bg flex items-center justify-center text-3xl mx-auto mb-2"
                style={{ boxShadow: '0 0 40px rgba(255,107,0,0.3)' }}>
                🎯
              </div>
              <h2 className="font-display text-2xl font-bold text-white">Presentation Mode</h2>
              <p className="text-gray-400 text-sm">Speak like you're giving a real presentation. AI will analyze your speech in real-time.</p>
            </div>

            {/* Topic picker */}
            <div className="card space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-white">Practice Topic</h3>
                <button onClick={randomTopic} className="flex items-center gap-1.5 text-sm text-orange-400 hover:text-orange-300 transition-colors">
                  <Shuffle size={14} /> Random
                </button>
              </div>
              <div className="p-4 rounded-xl bg-orange-500/8 border border-orange-500/20">
                <p className="text-orange-100 font-medium text-lg">&quot;{topic}&quot;</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {practiceTopics.map((t, i) => (
                  <button key={i}
                    onClick={() => setTopic(t)}
                    className={`text-left p-2.5 rounded-xl text-xs font-medium border transition-all ${topic === t ? 'border-orange-500 bg-orange-500/10 text-orange-300' : 'border-white/8 bg-white/3 text-gray-500 hover:border-white/20'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Tips */}
            <div className="card">
              <h3 className="font-display font-bold text-white mb-3">Before you start:</h3>
              <div className="space-y-2">
                {['Sit comfortably in a quiet room', 'Speak clearly and at a natural pace', 'Aim for 1–3 minutes of speaking', 'No camera required — voice only'].map((tip, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-gray-400">
                    <span className="text-orange-400">✓</span> {tip}
                  </div>
                ))}
              </div>
            </div>

            <button id="start-presentation-btn" onClick={startPresentation} className="btn-primary w-full text-lg py-4">
              🎤 Start Presentation
            </button>
          </div>
        )}

        {/* ===== PRESENTING STATE ===== */}
        {view === 'presenting' && (
          <div className="space-y-4 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs text-gray-500">Speaking about:</span>
                <p className="font-semibold text-white">&quot;{topic}&quot;</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="live-dot" />
                <span className="timer-display">{formatTime(elapsed)}</span>
              </div>
            </div>

            {/* Live transcript */}
            <div className="card">
              <div className="flex items-center gap-2 mb-3">
                <span className="live-dot" />
                <span className="text-xs font-semibold text-red-400">LIVE TRANSCRIPT</span>
              </div>
              <LiveTranscript
                text={transcript}
                currentWord={currentWord}
                isListening={isRecording}
                maxHeight="250px"
                placeholder="Start speaking... Your words will appear here in real time."
              />
            </div>

            {/* Waveform */}
            {isRecording && (
              <div className="card flex items-center justify-center py-6">
                <div className="waveform">
                  {[1,2,3,4,5,6,7,8].map(i => (
                    <div key={i} className="waveform-bar" style={{ animationDelay: `${i * 0.1}s` }} />
                  ))}
                </div>
                <span className="ml-4 text-orange-400 text-sm font-medium">Recording...</span>
              </div>
            )}

            {/* Stop button */}
            <div className="flex justify-center">
              <button id="stop-presentation-btn" onClick={stopPresentation} className="mic-btn recording" style={{ width: '80px', height: '80px' }}>
                <MicOff size={28} className="text-white" />
              </button>
            </div>
            <p className="text-center text-xs text-gray-600">Tap to end your presentation</p>
          </div>
        )}

        {/* ===== RESULT STATE ===== */}
        {view === 'result' && analysis && (
          <div className="space-y-5 animate-fade-in">
            {/* Score hero */}
            <div className="card text-center space-y-4">
              <h2 className="font-display text-2xl font-bold text-white">Presentation Results</h2>
              <ScoreRing score={analysis.overallScore} size={120} label="Overall Score" />
              <p className="text-gray-300 text-sm">{analysis.encouragement}</p>
            </div>

            {/* Breakdown */}
            <div className="card space-y-4">
              <h3 className="font-display font-bold text-white">Performance Breakdown</h3>
              {[
                { label: 'Fluency', value: analysis.fluency },
                { label: 'Grammar', value: analysis.grammar },
                { label: 'Confidence', value: analysis.confidence },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center gap-3">
                  <span className="text-sm text-gray-400 w-24">{label}</span>
                  <div className="flex-1 progress-bar">
                    <div className="progress-bar-fill" style={{ width: `${value}%` }} />
                  </div>
                  <span className="text-sm font-bold text-orange-400 w-10 text-right">{value}</span>
                </div>
              ))}
              <div className="flex gap-4 pt-2">
                <div className="flex-1 p-3 rounded-xl bg-white/3 border border-white/8 text-center">
                  <span className="text-xs text-gray-500 block">Speaking Speed</span>
                  <span className="font-bold text-white">{analysis.speed}</span>
                </div>
                <div className="flex-1 p-3 rounded-xl bg-white/3 border border-white/8 text-center">
                  <span className="text-xs text-gray-500 block">Tone</span>
                  <span className="font-bold text-white">{analysis.tone}</span>
                </div>
              </div>
            </div>

            {/* Transcript + feedback */}
            {transcript && (
              <FeedbackCard
                original={transcript}
                mistakes={analysis.mistakes.map(m => `"${m.original}" → "${m.correction}"`)}
                suggestions={analysis.suggestions}
                language={user.language}
              />
            )}

            {/* Action buttons */}
            <div className="flex gap-3">
              <button onClick={reset} className="btn-secondary flex-1 flex items-center justify-center gap-2">
                <RefreshCw size={16} /> Try Again
              </button>
              <button onClick={() => { reset(); setTopic(practiceTopics[Math.floor(Math.random() * practiceTopics.length)]); }}
                className="btn-primary flex-1 flex items-center justify-center gap-2">
                <Shuffle size={16} /> New Topic
              </button>
            </div>
          </div>
        )}

        {/* Empty result */}
        {view === 'result' && !analysis && (
          <div className="card text-center py-12">
            <p className="text-gray-500">No speech detected. Please speak louder or check microphone permissions.</p>
            <button onClick={reset} className="btn-primary mt-4">Try Again</button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function PresentationPage() {
  return (
    <AppProvider>
      <PresentationContent />
    </AppProvider>
  );
}
