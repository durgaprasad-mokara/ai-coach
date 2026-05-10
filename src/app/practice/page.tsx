'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { AppProvider, useApp } from '@/lib/store';
import Navbar from '@/components/Navbar';
import FeedbackCard from '@/components/FeedbackCard';
import LiveTranscript from '@/components/LiveTranscript';
import ScoreRing from '@/components/ScoreRing';
import { getSpeechEngine } from '@/lib/speechEngine';
import { analyzeGrammar, practicesentences, analyzeVoiceClarity, VoiceClarityResult } from '@/lib/aiEngine';
import { ChevronRight, Play, CheckCircle, Timer, Volume2, Mic, MicOff, AlignLeft, Zap, Sparkles } from 'lucide-react';

const exercises = [
  {
    id: 1,
    title: 'Warm-up: Lip Trills & Humming',
    youtubeId: 'fwNPp-RS4IY',
    instructions: 'Vibrate your lips like a motorboat. Hum gently from low to high pitch. Repeat 3 times to warm up your vocal cords.',
    timer: 3,
    tip: 'Keep your lips relaxed and jaw loose for best results.',
  },
  {
    id: 2,
    title: 'Breathing Control',
    youtubeId: 'JCLcrrNfomw',
    instructions: 'Breathe in for 4 counts, hold for 4, out for 8. This builds breath support for long sentences and confident speech.',
    timer: 4,
    tip: 'Breathe from your diaphragm, not your chest.',
  },
  {
    id: 3,
    title: 'Pitch Training',
    youtubeId: 'ZAx0UF_k2hM',
    instructions: 'Say "Good morning" in a low, medium, and high pitch. Practice varying your tone to sound more dynamic and engaging.',
    timer: 3,
    tip: 'A varied pitch keeps your audience engaged.',
  },
  {
    id: 4,
    title: 'Vocal Sirens',
    youtubeId: '1H1Dyqj8VvQ',
    instructions: 'Glide your voice up and down like a siren. Start low, go high, come back down. This expands your vocal range.',
    timer: 3,
    tip: 'Smooth transitions are more important than reaching extreme pitches.',
  },
  {
    id: 5,
    title: 'Song Practice',
    youtubeId: '3eT2NoTYwNA',
    instructions: 'Follow along with the practice song. Singing improves pronunciation, rhythm, and confidence in your voice.',
    timer: 5,
    tip: "Don't worry about being perfect — focus on rhythm and breath control.",
  },
];

type ViewMode = 'exercises' | 'listen-speak';

function PracticeContent() {
  const { user } = useApp();
  const [mode, setMode] = useState<ViewMode>('exercises');
  const [currentExercise, setCurrentExercise] = useState(0);
  const [completed, setCompleted] = useState<Set<number>>(new Set());
  const [timeLeft, setTimeLeft] = useState(exercises[0].timer * 60);
  const [timerActive, setTimerActive] = useState(false);

  // Listen & Speak state
  const [sentenceIdx, setSentenceIdx] = useState(0);
  const [speakPhase, setSpeakPhase] = useState<'listen' | 'speak' | 'feedback' | 'repeat'>('listen');
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [feedback, setFeedback] = useState<ReturnType<typeof analyzeGrammar> | null>(null);
  const [clarityResult, setClarityResult] = useState<VoiceClarityResult | null>(null);
  const [sessionScore, setSessionScore] = useState(0);
  const [scores, setScores] = useState<number[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const transcriptRef = useRef('');

  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);

  const currentSentence = practicesentences[sentenceIdx % practicesentences.length];
  const exercise = exercises[currentExercise];

  // Timer
  useEffect(() => {
    if (timerActive && timeLeft > 0) {
      timerRef.current = setInterval(() => setTimeLeft(t => t - 1), 1000);
    } else if (timeLeft === 0) {
      setTimerActive(false);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [timerActive, timeLeft]);

  const markDone = () => {
    setCompleted(prev => new Set([...prev, exercise.id]));
    setTimerActive(false);
    if (currentExercise < exercises.length - 1) {
      setCurrentExercise(i => i + 1);
      setTimeLeft(exercises[currentExercise + 1]?.timer * 60 || 180);
    } else {
      setMode('listen-speak');
    }
  };

  const formatTime = (s: number) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  const startRecording = useCallback(() => {
    setIsRecording(true);
    setTranscript('');
    const engine = getSpeechEngine();
    engine.setLanguage(user.language || 'English');
    engine.startListening(
      (t, _isFinal) => {
        setTranscript(t);
        transcriptRef.current = t;
      },
      (_error) => setIsRecording(false)
    );
  }, [user.language]);

  const { addSession } = useApp();
  const stopRecording = useCallback(() => {
    setIsRecording(false);
    getSpeechEngine().stopListening();
    const currentTranscript = transcriptRef.current;
    if (currentTranscript) {
      const result = analyzeGrammar(currentTranscript, user.language);
      const clarity = analyzeVoiceClarity(currentTranscript);
      setFeedback(result);
      setClarityResult(clarity);
      const newScore = Math.round((result.score + clarity.clarity) / 2);
      setScores(prev => [...prev, newScore]);
      setSessionScore(Math.round([...scores, newScore].reduce((a, b) => a + b, 0) / ([...scores, newScore].length)));
      setSpeakPhase('feedback');

      addSession({
        phase: 4,
        date: new Date().toISOString().split('T')[0],
        fluency: clarity.fluency,
        grammar: result.score,
        confidence: clarity.clarity,
        pronunciation: clarity.pronunciation,
        bodyLanguage: 75,
        practiceTime: 5,
      });
    }
  }, [user.language, scores, addSession]);

  const speakSentence = (text: string) => {
    getSpeechEngine().speak(text, user.language || 'English');
  };

  const nextSentence = () => {
    setSentenceIdx(i => i + 1);
    setSpeakPhase('listen');
    setTranscript('');
    setFeedback(null);
    setClarityResult(null);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <Navbar title="Voice & Clarity Practice" phase={1} />

      <div className="max-w-3xl mx-auto px-4 py-6">
        {/* Tab switcher */}
        <div className="tab-container mb-6">
          <button className={`tab-btn ${mode === 'exercises' ? 'active' : ''}`} onClick={() => setMode('exercises')}>
            🎬 Exercise Cards
          </button>
          <button className={`tab-btn ${mode === 'listen-speak' ? 'active' : ''}`} onClick={() => setMode('listen-speak')}>
            🎤 Listen & Speak
          </button>
        </div>

        {/* ===== EXERCISE CARDS MODE ===== */}
        {mode === 'exercises' && (
          <div className="space-y-4 animate-fade-in">
            {/* Progress */}
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500">Step {currentExercise + 1} of {exercises.length}</span>
              <span className="text-sm text-gray-500">{completed.size} completed</span>
            </div>
            <div className="progress-bar mb-6">
              <div className="progress-bar-fill" style={{ width: `${(completed.size / exercises.length) * 100}%` }} />
            </div>

            {/* Exercise card */}
            <div className="card">
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    {completed.has(exercise.id) && <CheckCircle size={16} className="text-green-400" />}
                    <span className="text-xs font-semibold text-orange-400 uppercase tracking-wider">Exercise {exercise.id}</span>
                  </div>
                  <h2 className="font-display text-xl font-bold text-white">{exercise.title}</h2>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-orange-500/10 border border-orange-500/20">
                  <Timer size={14} className="text-orange-400" />
                  <span className="font-display font-bold text-orange-400 text-sm">{exercise.timer} min</span>
                </div>
              </div>

              {/* YouTube embed */}
              <div className="w-full rounded-2xl overflow-hidden mb-6 bg-black" style={{ aspectRatio: '16/9' }}>
                <iframe
                  src={`https://www.youtube.com/embed/${exercise.youtubeId}?rel=0&modestbranding=1`}
                  title={exercise.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full"
                />
              </div>

              {/* Instructions */}
              <div className="p-4 rounded-xl bg-white/3 border border-white/8 mb-4">
                <p className="text-gray-300 leading-relaxed">{exercise.instructions}</p>
              </div>

              {/* Key tip */}
              <div className="flex items-start gap-3 p-3 rounded-xl bg-yellow-500/8 border border-yellow-500/20 mb-6">
                <span className="text-yellow-400 mt-0.5">💡</span>
                <p className="text-sm text-yellow-300"><strong>Key Tip:</strong> {exercise.tip}</p>
              </div>

              {/* Timer & controls */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setTimerActive(t => !t)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-all ${timerActive ? 'border-red-500/40 bg-red-500/10 text-red-400' : 'border-white/10 bg-white/5 text-gray-400 hover:bg-white/10'}`}
                  >
                    <Timer size={14} />
                    {timerActive ? 'Pause' : 'Start'} Timer
                  </button>
                  <span className="timer-display">{formatTime(timeLeft)}</span>
                </div>

                <button
                  id={`done-exercise-${exercise.id}`}
                  onClick={markDone}
                  className="btn-primary flex items-center gap-2"
                >
                  {currentExercise < exercises.length - 1 ? 'Done →' : 'Go to Listen Mode 🎤'}
                </button>
              </div>
            </div>

            {/* Steps overview */}
            <div className="grid grid-cols-5 gap-2">
              {exercises.map((ex, i) => (
                <button
                  key={ex.id}
                  onClick={() => { setCurrentExercise(i); setTimeLeft(ex.timer * 60); setTimerActive(false); }}
                  className={`p-2 rounded-xl text-center transition-all ${i === currentExercise ? 'border border-orange-500 bg-orange-500/10' : completed.has(ex.id) ? 'border border-green-500/30 bg-green-500/8' : 'border border-white/8 bg-white/3'}`}
                >
                  <span className="text-xs font-medium block">{ex.id}</span>
                  {completed.has(ex.id) && <CheckCircle size={10} className="text-green-400 mx-auto mt-0.5" />}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ===== LISTEN & SPEAK MODE ===== */}
        {mode === 'listen-speak' && (
          <div className="space-y-5 animate-fade-in">
            {/* Session score */}
            {scores.length > 0 && (
              <div className="card p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Session Score</p>
                  <p className="font-display text-2xl font-bold gradient-text">{sessionScore}/100</p>
                </div>
                <ScoreRing score={sessionScore} size={72} />
              </div>
            )}

            {/* Phase indicator */}
            <div className="flex gap-2">
              {(['listen', 'speak', 'feedback'] as const).map((p, i) => (
                <div key={p} className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-1 rounded-md font-medium ${speakPhase === p ? 'gradient-bg text-white' : 'bg-white/5 text-gray-500'}`}>
                    {i + 1}. {p.charAt(0).toUpperCase() + p.slice(1)}
                  </span>
                  {i < 2 && <ChevronRight size={12} className="text-gray-600" />}
                </div>
              ))}
            </div>

            {/* Sentence card */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-semibold text-gray-500">SENTENCE {sentenceIdx + 1}</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => speakSentence(currentSentence.english)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-gray-400 hover:text-orange-400 hover:border-orange-500/30 transition-all"
                  >
                    <Volume2 size={12} /> Listen EN
                  </button>
                  <button
                    onClick={() => speakSentence(currentSentence.telugu)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-gray-400 hover:text-orange-400 hover:border-orange-500/30 transition-all"
                  >
                    <Volume2 size={12} /> Listen TE
                  </button>
                </div>
              </div>

              {/* Telugu */}
              <div className="p-4 rounded-xl bg-orange-500/5 border border-orange-500/15 mb-3">
                <span className="text-xs text-orange-400 font-medium block mb-1">Telugu</span>
                <p className="text-lg font-medium text-orange-100">{currentSentence.telugu}</p>
              </div>

              {/* English */}
              <div className="p-4 rounded-xl bg-white/3 border border-white/8">
                <span className="text-xs text-gray-500 font-medium block mb-1">English</span>
                <p className="text-lg font-medium text-white">{currentSentence.english}</p>
              </div>
            </div>

            {/* Mic section */}
            {(speakPhase === 'listen' || speakPhase === 'speak' || speakPhase === 'repeat') && (
              <div className="card text-center space-y-4">
                <p className="text-gray-400 text-sm">
                  {speakPhase === 'listen' ? '👂 Listen carefully, then click to speak' : 'Now speak the sentence in your own words:'}
                </p>

                <LiveTranscript text={transcript} isListening={isRecording} />

                <div className="flex items-center justify-center gap-4">
                  {!isRecording ? (
                    <button
                      id="start-speaking-btn"
                      onClick={() => { setSpeakPhase('speak'); startRecording(); }}
                      className="mic-btn"
                    >
                      <Mic size={24} className="text-white" />
                    </button>
                  ) : (
                    <button
                      id="stop-speaking-btn"
                      onClick={stopRecording}
                      className="mic-btn recording"
                    >
                      <MicOff size={24} className="text-white" />
                    </button>
                  )}
                </div>

                {isRecording && (
                  <div className="waveform justify-center">
                    {[1,2,3,4,5].map(i => <div key={i} className="waveform-bar" />)}
                  </div>
                )}
              </div>
            )}

            {/* Feedback */}
            {speakPhase === 'feedback' && feedback && clarityResult && (
              <div className="space-y-4 animate-fade-in">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
                    <Sparkles size={20} className="text-orange-400" />
                    AI Vocal Analysis
                  </h3>
                  <ScoreRing score={Math.round((feedback.score + clarityResult.clarity) / 2)} size={72} />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'Clarity', val: clarityResult.clarity, color: 'text-orange-400' },
                    { label: 'Pronounce', val: clarityResult.pronunciation, color: 'text-blue-400' },
                    { label: 'Fluency', val: clarityResult.fluency, color: 'text-emerald-400' },
                  ].map(m => (
                    <div key={m.label} className="card p-3 text-center">
                      <p className={`text-xl font-black font-display ${m.color}`}>{Math.round(m.val)}%</p>
                      <p className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">{m.label}</p>
                    </div>
                  ))}
                </div>

                <div className={`p-4 rounded-xl border ${clarityResult.clarity < 70 ? 'bg-red-500/10 border-red-500/20 text-red-300' : 'bg-green-500/10 border-green-500/20 text-green-300'} text-sm font-medium`}>
                  {clarityResult.clarity < 70 ? '⚠️ Not clear. Try to speak closer to the mic.' : '✅ Voice clarity is excellent!'}
                </div>

                <FeedbackCard
                  original={transcript}
                  corrected={feedback.corrected}
                  improved={feedback.improved}
                  mistakes={feedback.mistakes.map(m => `"${m.word}" → "${m.correction}": ${m.explanation}`)}
                  suggestions={clarityResult.suggestions}
                  language={user.language}
                />

                <div className="flex gap-3">
                  <button
                    onClick={() => { setSpeakPhase('repeat'); setTranscript(''); setFeedback(null); setClarityResult(null); }}
                    className="btn-secondary flex-1"
                  >
                    🔁 Repeat
                  </button>
                  <button
                    id="next-sentence-btn"
                    onClick={nextSentence}
                    className="btn-primary flex-1"
                  >
                    Next Sentence →
                  </button>
                </div>
              </div>
            )}

            {/* Next sentence prompt */}
            {speakPhase === 'listen' && (
              <button onClick={nextSentence} className="text-sm text-gray-500 hover:text-orange-400 transition-colors mx-auto block">
                Skip to next sentence →
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function PracticePage() {
  return (
    <AppProvider>
      <PracticeContent />
    </AppProvider>
  );
}
