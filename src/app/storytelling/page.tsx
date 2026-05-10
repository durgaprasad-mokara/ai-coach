'use client';

import { useState, useCallback, useRef } from 'react';
import { AppProvider, useApp } from '@/lib/store';
import Navbar from '@/components/Navbar';
import FeedbackCard from '@/components/FeedbackCard';
import LiveTranscript from '@/components/LiveTranscript';
import SpeakerButton from '@/components/SpeakerButton';
import { getSpeechEngine } from '@/lib/speechEngine';
import { analyzeStory } from '@/lib/aiEngine';
import { Mic, MicOff, Upload, Type, Image as ImageIcon, RefreshCw } from 'lucide-react';

type InputMode = 'voice' | 'text' | 'image';
type View = 'input' | 'result';

function StorytellingContent() {
  const { user } = useApp();
  const [inputMode, setInputMode] = useState<InputMode>('voice');
  const [view, setView] = useState<View>('input');
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [textInput, setTextInput] = useState('');
  const [currentWord, setCurrentWord] = useState('');
  const [analysis, setAnalysis] = useState<ReturnType<typeof analyzeStory> | null>(null);
  const [imageCaption, setImageCaption] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const startRecording = useCallback(() => {
    setIsRecording(true);
    setTranscript('');
    const engine = getSpeechEngine();
    engine.setLanguage(user.language || 'English');
    engine.startListening((t, _isFinal) => {
      setTranscript(t);
      const words = t.split(' ');
      setCurrentWord(words[words.length - 1] || '');
    });
  }, [user.language]);

  const stopRecording = useCallback(() => {
    setIsRecording(false);
    getSpeechEngine().stopListening();
  }, []);

  const { addSession } = useApp();
  const analyzeContent = () => {
    const content = inputMode === 'voice' ? transcript : inputMode === 'text' ? textInput : imageCaption;
    if (!content.trim()) return;
    const result = analyzeStory(content);
    setAnalysis(result);
    setView('result');

    addSession({
      phase: 3,
      date: new Date().toISOString().split('T')[0],
      fluency: result.analysis.flowScore,
      grammar: result.analysis.grammarScore,
      confidence: result.analysis.vocabularyScore,
      pronunciation: 80,
      bodyLanguage: 75,
      practiceTime: 5,
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setImageCaption(`A story inspired by my image: Once upon a time, in a beautiful place, I discovered something truly remarkable. The moment was unforgettable. It changed how I see the world around me.`);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <Navbar title="Storytelling" phase={3} />

      <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">

        {view === 'input' && (
          <div className="space-y-5 animate-fade-in">
            {/* Header */}
            <div className="card text-center">
              <div className="w-14 h-14 rounded-2xl gradient-bg flex items-center justify-center text-2xl mx-auto mb-3">
                📖
              </div>
              <h2 className="font-display text-2xl font-bold text-white">Storytelling Coach</h2>
              <p className="text-gray-400 text-sm mt-1">Speak, type, or upload an image to create and improve your story</p>
            </div>

            {/* Input mode tabs */}
            <div className="tab-container">
              {([
                { id: 'voice', label: '🎤 Voice', icon: Mic },
                { id: 'text', label: '⌨️ Text', icon: Type },
                { id: 'image', label: '🖼️ Image', icon: ImageIcon },
              ] as const).map(m => (
                <button key={m.id} onClick={() => setInputMode(m.id)} className={`tab-btn ${inputMode === m.id ? 'active' : ''}`}>
                  {m.label}
                </button>
              ))}
            </div>

            {/* ===== VOICE INPUT ===== */}
            {inputMode === 'voice' && (
              <div className="card space-y-4">
                <h3 className="font-display font-bold text-white">Speak Your Story</h3>
                <p className="text-sm text-gray-400">
                  {isRecording ? '🎙️ Listening... Speak naturally and tell your story.' : 'Tap the mic button below and start telling your story.'}
                </p>

                <LiveTranscript
                  text={transcript}
                  currentWord={currentWord}
                  isListening={isRecording}
                  placeholder="Your story will appear here word by word as you speak..."
                  maxHeight="200px"
                />

                <div className="flex items-center justify-center gap-6">
                  {!isRecording ? (
                    <button id="story-mic-btn" onClick={startRecording} className="mic-btn" style={{ width: '80px', height: '80px' }}>
                      <Mic size={28} className="text-white" />
                    </button>
                  ) : (
                    <button id="story-stop-btn" onClick={stopRecording} className="mic-btn recording" style={{ width: '80px', height: '80px' }}>
                      <MicOff size={28} className="text-white" />
                    </button>
                  )}
                </div>

                {isRecording && (
                  <div className="waveform justify-center">
                    {[1,2,3,4,5,6,7].map(i => <div key={i} className="waveform-bar" style={{ animationDelay: `${i * 0.08}s` }} />)}
                  </div>
                )}

                {transcript && !isRecording && (
                  <div className="flex gap-2">
                    <button onClick={() => setTranscript('')} className="btn-secondary flex items-center gap-2 flex-1">
                      <RefreshCw size={14} /> Clear
                    </button>
                    <button id="analyze-story-btn" onClick={analyzeContent} className="btn-primary flex-1">
                      ✨ Analyze Story
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ===== TEXT INPUT ===== */}
            {inputMode === 'text' && (
              <div className="card space-y-4">
                <h3 className="font-display font-bold text-white">Type Your Story</h3>
                <textarea
                  id="story-text-input"
                  className="input-field"
                  rows={8}
                  placeholder="Once upon a time, I went to a beautiful place..."
                  value={textInput}
                  onChange={e => setTextInput(e.target.value)}
                />
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>{textInput.split(' ').filter(Boolean).length} words</span>
                  <span>Aim for 4–6 sentences</span>
                </div>
                <button
                  id="analyze-text-btn"
                  onClick={analyzeContent}
                  disabled={!textInput.trim()}
                  className="btn-primary w-full disabled:opacity-40"
                >
                  ✨ Analyze Story
                </button>
              </div>
            )}

            {/* ===== IMAGE INPUT ===== */}
            {inputMode === 'image' && (
              <div className="card space-y-4">
                <h3 className="font-display font-bold text-white">Generate Story from Image</h3>
                <div
                  onClick={() => fileRef.current?.click()}
                  className="border-2 border-dashed border-white/15 rounded-2xl p-10 text-center cursor-pointer hover:border-orange-500/40 hover:bg-orange-500/3 transition-all"
                >
                  <Upload size={32} className="text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm">Click to upload an image</p>
                  <p className="text-gray-600 text-xs mt-1">JPG, PNG, GIF up to 10MB</p>
                </div>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                {imageCaption && (
                  <>
                    <div className="p-4 rounded-xl bg-green-500/8 border border-green-500/20">
                      <p className="text-xs text-green-400 mb-1">Generated Story:</p>
                      <p className="text-sm text-gray-300">{imageCaption}</p>
                    </div>
                    <button id="analyze-image-btn" onClick={analyzeContent} className="btn-primary w-full">
                      ✨ Analyze & Improve
                    </button>
                  </>
                )}
              </div>
            )}

            {/* Guide */}
            <div className="card space-y-2">
              <h3 className="font-display font-bold text-white text-sm">Story Structure Guide</h3>
              {[
                { emoji: '🌅', title: 'Beginning', tip: 'Set the scene — where, when, who' },
                { emoji: '⚡', title: 'Middle', tip: 'The main event or challenge' },
                { emoji: '🌟', title: 'End', tip: 'Resolution or lesson learned' },
              ].map(({ emoji, title, tip }) => (
                <div key={title} className="flex items-start gap-3 p-2">
                  <span className="text-lg">{emoji}</span>
                  <div>
                    <p className="text-sm font-semibold text-white">{title}</p>
                    <p className="text-xs text-gray-500">{tip}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===== RESULT VIEW ===== */}
        {view === 'result' && analysis && (
          <div className="space-y-5 animate-fade-in">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-white">Story Analysis</h2>
              <button onClick={() => setView('input')} className="btn-secondary py-2 px-4 text-sm">
                ← Back
              </button>
            </div>

            {/* Scores */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Grammar', score: analysis.analysis.grammarScore },
                { label: 'Story Flow', score: analysis.analysis.flowScore },
                { label: 'Vocabulary', score: analysis.analysis.vocabularyScore },
              ].map(({ label, score }) => (
                <div key={label} className="card p-4 text-center">
                  <p className="font-display text-2xl font-bold gradient-text">{score}</p>
                  <p className="text-xs text-gray-500 mt-1">{label}</p>
                </div>
              ))}
            </div>

            {/* Story cards */}
            <div className="space-y-3">
              {/* Original */}
              <div className="card">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold text-gray-500">📖 YOUR STORY</h3>
                  <SpeakerButton text={analysis.original} language={user.language} size="sm" />
                </div>
                <p className="text-gray-300 leading-relaxed">{analysis.original}</p>
              </div>

              {/* Corrected */}
              <div className="card border-green-500/20 bg-green-500/3">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold text-green-400">✅ CORRECTED</h3>
                  <SpeakerButton text={analysis.corrected} language={user.language} size="sm" />
                </div>
                <p className="text-green-100 leading-relaxed">{analysis.corrected}</p>
              </div>

              {/* Improved */}
              <div className="card border-purple-500/20 bg-purple-500/3">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold text-purple-400">✨ IMPROVED VERSION</h3>
                  <SpeakerButton text={analysis.improved} size="sm" />
                </div>
                <p className="text-purple-100 leading-relaxed">{analysis.improved}</p>
              </div>

              {/* Translations */}
              <div className="card">
                <h3 className="text-sm font-semibold text-gray-400 mb-3">🌐 TRANSLATIONS</h3>
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-white/3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-orange-400 font-medium">Telugu</span>
                      <SpeakerButton text={analysis.teluguTranslation} language="Telugu" size="sm" />
                    </div>
                    <p className="text-sm text-gray-300 mt-1">{analysis.teluguTranslation}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-white/3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-blue-400 font-medium">Hindi</span>
                      <SpeakerButton text={analysis.hindiTranslation} language="Hindi" size="sm" />
                    </div>
                    <p className="text-sm text-gray-300 mt-1">{analysis.hindiTranslation}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Mistakes & suggestions */}
            <FeedbackCard
              mistakes={analysis.analysis.mistakes}
              suggestions={analysis.analysis.suggestions}
              language={user.language}
            />

            <button onClick={() => { setView('input'); setTranscript(''); setTextInput(''); setAnalysis(null); }}
              className="btn-primary w-full">
              🔄 Tell Another Story
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function StorytellingPage() {
  return (
    <AppProvider>
      <StorytellingContent />
    </AppProvider>
  );
}
