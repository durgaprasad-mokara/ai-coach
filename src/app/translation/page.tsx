'use client';

import { useState, useCallback } from 'react';
import { AppProvider, useApp } from '@/lib/store';
import Navbar from '@/components/Navbar';
import SpeakerButton from '@/components/SpeakerButton';
import { getSpeechEngine } from '@/lib/speechEngine';
import { translateText } from '@/lib/aiEngine';
import { Mic, MicOff, ArrowRight, Upload } from 'lucide-react';

type Lang = 'Telugu' | 'English' | 'Hindi';
type InputType = 'text' | 'voice' | 'image';

const examplePhrases = [
  { text: 'I will get back to you', context: 'Professional' },
  { text: 'Good morning, how are you?', context: 'Greeting' },
  { text: 'Please let me know', context: 'Request' },
  { text: 'I am going to school', context: 'Daily' },
  { text: 'Thank you very much', context: 'Gratitude' },
  { text: 'I need your help', context: 'Request' },
];

const detectTone = (text: string) => {
  if (/please|kindly|would you/i.test(text)) return 'Polite';
  if (/meeting|office|project|deadline/i.test(text)) return 'Professional';
  if (/hello|hi|morning|evening/i.test(text)) return 'Greeting';
  return 'General';
};

function TranslationContent() {
  const { user } = useApp();
  const [inputLang, setInputLang] = useState<Lang>('English');
  const [targetLang, setTargetLang] = useState<Lang>('Telugu');
  const [inputText, setInputText] = useState('');
  const [inputType, setInputType] = useState<InputType>('text');
  const [result, setResult] = useState<ReturnType<typeof translateText> | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const switchLangs = () => {
    setInputLang(targetLang);
    setTargetLang(inputLang);
    setResult(null);
  };

  const translate = () => {
    if (!inputText.trim()) return;
    setIsLoading(true);
    setTimeout(() => {
      const res = translateText(inputText, targetLang);
      setResult(res);
      setIsLoading(false);

      addSession({
        phase: 7,
        date: new Date().toISOString().split('T')[0],
        fluency: 90,
        grammar: 95,
        confidence: 85,
        pronunciation: 80,
        bodyLanguage: 70,
        practiceTime: 1,
      });
    }, 600);
  };

  const { addSession } = useApp();

  const startRecording = useCallback(() => {
    setIsRecording(true);
    setInputText('');
    engine.startListening(
      (t, _isFinal) => setInputText(t),
      (_err) => setIsRecording(false)
    );
  }, [inputLang]);

  const stopRecording = useCallback(() => {
    setIsRecording(false);
    getSpeechEngine().stopListening();
  }, []);

  const langs: Lang[] = ['Telugu', 'English', 'Hindi'];
  const langFlags: Record<Lang, string> = { Telugu: '🇮🇳', English: '🇬🇧', Hindi: '🇮🇳' };
  const langNative: Record<Lang, string> = { Telugu: 'తెలుగు', English: 'English', Hindi: 'हिंदी' };

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <Navbar title="Multilingual Translator" phase={7} />

      <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
        {/* Header */}
        <div className="card text-center">
          <div className="w-14 h-14 rounded-2xl gradient-bg flex items-center justify-center text-2xl mx-auto mb-3">
            🌐
          </div>
          <h2 className="font-display text-2xl font-bold text-white">Multilingual Translator</h2>
          <p className="text-sm text-gray-400 mt-1">Translate, understand meanings, and learn word-by-word</p>
        </div>

        {/* Language selector */}
        <div className="card">
          <div className="flex items-center gap-3">
            {/* Input lang */}
            <div className="flex-1">
              <p className="text-xs text-gray-500 mb-1.5">From</p>
              <div className="flex gap-1.5">
                {langs.map(l => (
                  <button key={l} onClick={() => { setInputLang(l); setResult(null); }}
                    className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition-all ${inputLang === l ? 'gradient-bg text-white border-transparent' : 'border-white/10 bg-white/3 text-gray-400 hover:border-white/20'}`}>
                    {langFlags[l]} {l}
                  </button>
                ))}
              </div>
            </div>

            {/* Swap */}
            <button onClick={switchLangs}
              className="w-10 h-10 rounded-xl border border-white/15 bg-white/5 flex items-center justify-center hover:bg-white/10 hover:border-orange-500/30 transition-all mt-5">
              ⇄
            </button>

            {/* Target lang */}
            <div className="flex-1">
              <p className="text-xs text-gray-500 mb-1.5">To</p>
              <div className="flex gap-1.5">
                {langs.map(l => (
                  <button key={l} onClick={() => { setTargetLang(l); setResult(null); }}
                    className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition-all ${targetLang === l ? 'gradient-bg text-white border-transparent' : 'border-white/10 bg-white/3 text-gray-400 hover:border-white/20'}`}>
                    {langFlags[l]} {l}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Input type tabs */}
        <div className="tab-container">
          {([
            { id: 'text', label: '⌨️ Text' },
            { id: 'voice', label: '🎤 Voice' },
            { id: 'image', label: '🖼️ Image' },
          ] as const).map(({ id, label }) => (
            <button key={id} onClick={() => setInputType(id)} className={`tab-btn ${inputType === id ? 'active' : ''}`}>
              {label}
            </button>
          ))}
        </div>

        {/* Input area */}
        <div className="card space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-lg">{langFlags[inputLang]}</span>
              <span className="text-sm font-semibold text-white">{inputLang}</span>
              <span className="text-xs text-gray-500">({langNative[inputLang]})</span>
            </div>
            {inputText && (
              <SpeakerButton text={inputText} language={inputLang} size="sm" />
            )}
          </div>

          {inputType === 'text' && (
            <textarea
              id="translate-input"
              value={inputText}
              onChange={e => { setInputText(e.target.value); setResult(null); }}
              className="input-field"
              rows={4}
              placeholder={`Type in ${inputLang}...`}
            />
          )}

          {inputType === 'voice' && (
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-white/3 border border-white/8 min-h-20">
                {inputText ? (
                  <p className="text-gray-200">{inputText}</p>
                ) : (
                  <p className="text-gray-600 italic text-sm">{isRecording ? 'Listening...' : 'Tap mic to start speaking'}</p>
                )}
              </div>
              <div className="flex items-center justify-center gap-4">
                {!isRecording ? (
                  <button id="translate-mic-btn" onClick={startRecording} className="mic-btn">
                    <Mic size={22} className="text-white" />
                  </button>
                ) : (
                  <button id="translate-stop-btn" onClick={stopRecording} className="mic-btn recording">
                    <MicOff size={22} className="text-white" />
                  </button>
                )}
              </div>
              {isRecording && (
                <div className="waveform justify-center">
                  {[1, 2, 3, 4, 5].map(i => <div key={i} className="waveform-bar" />)}
                </div>
              )}
            </div>
          )}

          {inputType === 'image' && (
            <div className="border-2 border-dashed border-white/15 rounded-2xl p-10 text-center cursor-pointer hover:border-orange-500/40 transition-all"
              onClick={() => setInputText('A beautiful landscape with mountains and a river, captured during golden hour.')}>
              <Upload size={28} className="text-gray-600 mx-auto mb-2" />
              <p className="text-sm text-gray-500">Click to upload image (simulated)</p>
            </div>
          )}

          {/* Quick examples */}
          {!inputText && (
            <div>
              <p className="text-xs text-gray-500 mb-2">Quick examples:</p>
              <div className="flex flex-wrap gap-2">
                {examplePhrases.map((p, i) => (
                  <button key={i} onClick={() => setInputText(p.text)}
                    className="text-xs px-3 py-1.5 rounded-lg border border-white/8 bg-white/3 text-gray-400 hover:border-orange-500/30 hover:text-orange-400 transition-all">
                    &quot;{p.text.slice(0, 20)}...&quot;
                  </button>
                ))}
              </div>
            </div>
          )}

          <button id="translate-btn" onClick={translate}
            disabled={!inputText.trim() || isLoading}
            className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-40">
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            ) : (
              <><ArrowRight size={16} /> Translate to {targetLang}</>
            )}
          </button>
        </div>

        {/* ===== RESULTS ===== */}
        {result && (
          <div className="space-y-4 animate-fade-in">
            {/* Translation */}
            <div className="card border-orange-500/20 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{langFlags[targetLang]}</span>
                  <span className="text-sm font-semibold text-orange-300">{targetLang} Translation</span>
                </div>
                <SpeakerButton text={result.translated} language={targetLang} />
              </div>
              <div className="p-4 rounded-xl bg-orange-500/5 border border-orange-500/15">
                <p className="text-lg text-orange-100 font-medium">{result.translated}</p>
              </div>

              {/* Tone detection */}
              <div className="flex items-center gap-2 text-xs">
                <span className="text-gray-500">Detected tone:</span>
                <span className="lang-badge">{detectTone(result.original)}</span>
              </div>
            </div>

            {/* Meaning & explanation */}
            <div className="card space-y-3">
              <h3 className="font-display font-bold text-white">💡 Meaning & Explanation</h3>
              <div className="p-3 rounded-xl bg-blue-500/8 border border-blue-500/20">
                <p className="text-sm text-gray-400 mb-1">Meaning:</p>
                <p className="text-blue-200 font-medium">{result.meaning}</p>
              </div>
              <div className="p-3 rounded-xl bg-white/3 border border-white/8">
                <p className="text-sm text-gray-400 mb-1">Explanation:</p>
                <p className="text-gray-300 text-sm">{result.explanation}</p>
              </div>

              {result.alternates.length > 0 && (
                <div>
                  <p className="text-xs text-gray-500 mb-2">Alternative phrasings:</p>
                  <div className="space-y-1">
                    {result.alternates.map((a, i) => (
                      <div key={i} className="flex items-start gap-2 text-sm text-gray-400">
                        <span className="text-orange-400">→</span> {a}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Word-by-word breakdown */}
            <div className="card space-y-3">
              <h3 className="font-display font-bold text-white">🔤 Word-by-Word Breakdown</h3>
              <div className="flex flex-wrap gap-3">
                {result.wordBreakdown.map((wb, i) => (
                  <div key={i} className="flex flex-col items-center gap-1 p-3 rounded-xl border border-white/8 bg-white/3 min-w-16">
                    <span className="text-white font-semibold text-sm">{wb.word}</span>
                    <div className="w-full h-px bg-white/10" />
                    <span className="text-orange-400 text-xs text-center">{wb.meaning}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* All languages */}
            <div className="card space-y-3">
              <h3 className="font-display font-bold text-white">🌍 All Languages Mode</h3>
              {(['Telugu', 'English', 'Hindi'] as Lang[]).map(lang => {
                const tr = translateText(result.original, lang);
                return (
                  <div key={lang} className="flex items-center gap-3 p-3 rounded-xl bg-white/3 border border-white/8">
                    <span className="text-lg">{langFlags[lang]}</span>
                    <div className="flex-1">
                      <span className="text-xs text-gray-500 block">{lang}</span>
                      <p className="text-sm text-gray-200">{lang === 'English' ? result.original : tr.translated}</p>
                    </div>
                    <SpeakerButton text={lang === 'English' ? result.original : tr.translated} language={lang} size="sm" />
                  </div>
                );
              })}
            </div>

            <button onClick={() => { setResult(null); setInputText(''); }}
              className="btn-secondary w-full">
              🔄 Translate Another
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TranslationPage() {
  return (
    <AppProvider>
      <TranslationContent />
    </AppProvider>
  );
}
