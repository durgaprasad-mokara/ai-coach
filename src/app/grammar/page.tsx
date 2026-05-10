'use client';

import { useState, useCallback, useRef } from 'react';
import { AppProvider, useApp } from '@/lib/store';
import Navbar from '@/components/Navbar';
import FeedbackCard from '@/components/FeedbackCard';
import LiveTranscript from '@/components/LiveTranscript';
import { getSpeechEngine } from '@/lib/speechEngine';
import { analyzeGrammar } from '@/lib/aiEngine';
import { Mic, MicOff, Volume2, VolumeX } from 'lucide-react';

function GrammarContent() {
  const { user } = useApp();
  const [textInput, setTextInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [currentWord, setCurrentWord] = useState('');
  const [analysis, setAnalysis] = useState<ReturnType<typeof analyzeGrammar> | null>(null);
  const [inputMode, setInputMode] = useState<'type' | 'speak'>('type');
  const [language, setLanguage] = useState<'Telugu' | 'English' | 'Hindi'>(user.language || 'English');
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const transcriptRef = useRef('');

  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);

  const startRecording = useCallback(() => {
    setIsRecording(true); setTranscript('');
    const engine = getSpeechEngine();
    engine.setLanguage(language);
    engine.startListening(
      (t, _isFinal) => {
        setTranscript(t);
        transcriptRef.current = t;
        const words = t.split(' ');
        setCurrentWord(words[words.length - 1] || '');
      },
      (_err) => setIsRecording(false)
    );
  }, [language]);

  const stopRecording = useCallback(() => {
    setIsRecording(false);
    if (timerRef.current) clearInterval(timerRef.current);
    getSpeechEngine().stopListening();
    if (transcriptRef.current) setTextInput(transcriptRef.current);
  }, []);

  const speakText = () => {
    const text = textInput || transcript;
    if (!text) return;
    if (isSpeaking) {
      getSpeechEngine().stopSpeaking();
      setIsSpeaking(false);
      return;
    }
    setIsSpeaking(true);
    getSpeechEngine().speak(text, language, undefined, () => setIsSpeaking(false));
  };

  const { addSession } = useApp();
  const analyze = () => {
    const text = textInput || transcript;
    if (!text.trim()) return;
    const res = analyzeGrammar(text, language);
    setAnalysis(res);

    addSession({
      phase: 4,
      date: new Date().toISOString().split('T')[0],
      fluency: res.score,
      grammar: res.score,
      confidence: res.score - 10,
      pronunciation: res.score - 5,
      bodyLanguage: 70,
      practiceTime: 5,
    });
  };

  const examples = [
    'I am go to school yesterday',
    "She don't likes to read books",
    'He have went to the market',
    'I has been waiting since morning',
  ];

  return (
    <div style={{ minHeight:'100vh', background:'#080810', position:'relative' }}>
      <div className="bg-mesh" />
      <Navbar title="Grammar & Spelling Coach" phase={4} />

      <div style={{ position:'relative', zIndex:1, maxWidth:720, margin:'0 auto', padding:'24px 20px 64px' }}>

        {/* Language pills */}
        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:16 }} className="a-fade-in">
          <span style={{ fontSize:13, color:'rgba(255,255,255,0.3)', fontWeight:500 }}>Language:</span>
          {(['Telugu','English','Hindi'] as const).map(l => (
            <button key={l} onClick={() => setLanguage(l)} className={`lang-pill ${language===l ? 'active' : ''}`}>{l}</button>
          ))}
        </div>

        {/* Mode tabs */}
        <div className="tab-bar" style={{ marginBottom:16 }}>
          {[{ id:'type' as const, label:'⌨️ Type Text' }, { id:'speak' as const, label:'🎤 Speak' }].map(m => (
            <button key={m.id} onClick={() => setInputMode(m.id)} className={`tab-item ${inputMode===m.id ? 'active' : ''}`}>
              {m.label}
            </button>
          ))}
        </div>

        {/* ─── TYPE MODE ─── */}
        {inputMode === 'type' && (
          <div className="card a-fade-up" style={{ marginBottom:16 }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
              <h3 style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:16, color:'white' }}>Enter Your Text</h3>
              <button onClick={speakText} style={{
                display:'flex', alignItems:'center', gap:6,
                padding:'6px 14px', borderRadius:10,
                border:`1px solid ${isSpeaking ? 'rgba(255,107,0,0.4)' : 'rgba(255,255,255,0.08)'}`,
                background: isSpeaking ? 'rgba(255,107,0,0.12)' : 'rgba(255,255,255,0.04)',
                color: isSpeaking ? '#ff8c38' : 'rgba(255,255,255,0.4)',
                fontSize:12, fontWeight:600, cursor:'pointer', transition:'all 0.2s',
                fontFamily:'var(--font-display)',
              }}>
                {isSpeaking ? <><VolumeX size={13}/> Stop</> : <><Volume2 size={13}/> Listen</>}
              </button>
            </div>

            <textarea
              id="grammar-input"
              value={textInput}
              onChange={e => { setTextInput(e.target.value); setAnalysis(null); }}
              className="input"
              rows={5}
              placeholder="Type a sentence or paragraph to check grammar and spelling…"
              style={{ marginBottom:14 }}
            />

            {/* Example chips */}
            <p style={{ fontSize:12, color:'rgba(255,255,255,0.25)', marginBottom:8, fontWeight:500 }}>Try these examples:</p>
            <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginBottom:16 }}>
              {examples.map((ex, i) => (
                <button key={i} onClick={() => setTextInput(ex)} style={{
                  padding:'5px 12px', borderRadius:8,
                  border:'1px solid rgba(255,255,255,0.07)',
                  background:'rgba(255,255,255,0.03)',
                  color:'rgba(255,255,255,0.4)', fontSize:12, cursor:'pointer',
                  transition:'all 0.2s',
                }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor='rgba(255,107,0,0.3)'; e.currentTarget.style.color='#ff8c38'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(255,255,255,0.07)'; e.currentTarget.style.color='rgba(255,255,255,0.4)'; }}
                >
                  {ex.slice(0,28)}…
                </button>
              ))}
            </div>

            <button
              id="check-grammar-btn"
              onClick={analyze}
              disabled={!textInput.trim()}
              className="btn btn-primary btn-full"
              style={{ fontSize:15 }}
            >
              🔍 Check Grammar & Spelling
            </button>
          </div>
        )}

        {/* ─── SPEAK MODE ─── */}
        {inputMode === 'speak' && (
          <div className="card a-fade-up" style={{ marginBottom:16 }}>
            <h3 style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:16, color:'white', marginBottom:14 }}>Speak Your Text</h3>

            <LiveTranscript
              text={transcript}
              currentWord={currentWord}
              isListening={isRecording}
              placeholder="Tap the mic and start speaking…"
            />

            <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:20, marginTop:20 }}>
              <button
                id={isRecording ? 'grammar-stop-btn' : 'grammar-mic-btn'}
                onClick={isRecording ? stopRecording : startRecording}
                className={`mic-fab size-md ${isRecording ? 'recording' : ''}`}
              >
                {!isRecording && <div className="ring" />}
                {isRecording ? <MicOff size={22} color="white" /> : <Mic size={22} color="white" />}
              </button>

              {(transcript || textInput) && (
                <button onClick={speakText} style={{
                  display:'flex', alignItems:'center', gap:6, padding:'9px 16px', borderRadius:11,
                  border:`1px solid ${isSpeaking ? 'rgba(255,107,0,0.4)' : 'rgba(255,255,255,0.08)'}`,
                  background: isSpeaking ? 'rgba(255,107,0,0.12)' : 'rgba(255,255,255,0.04)',
                  color: isSpeaking ? '#ff8c38' : 'rgba(255,255,255,0.4)',
                  fontSize:13, fontWeight:600, cursor:'pointer', transition:'all 0.2s',
                }}>
                  {isSpeaking ? <VolumeX size={14}/> : <Volume2 size={14}/>}
                  {isSpeaking ? 'Stop' : 'Listen back'}
                </button>
              )}
            </div>

            {isRecording && (
              <div style={{ display:'flex', justifyContent:'center', marginTop:16 }}>
                <div className="waveform">
                  {Array.from({length:8}).map((_,i) => <div key={i} className={`wave-bar ${isRecording ? 'active' : ''}`} />)}
                </div>
              </div>
            )}

            {transcript && !isRecording && (
              <button id="grammar-analyze-btn" onClick={analyze} className="btn btn-primary btn-full" style={{ marginTop:16 }}>
                🔍 Check Grammar
              </button>
            )}
          </div>
        )}

        {/* ─── RESULTS ─── */}
        {analysis && (
          <div style={{ display:'flex', flexDirection:'column', gap:14 }} className="a-fade-up">
            {/* Score header */}
            <div style={{
              display:'flex', alignItems:'center', justifyContent:'space-between',
              padding:'18px 22px', borderRadius:16,
              background:'linear-gradient(135deg, rgba(255,107,0,0.1), rgba(255,107,0,0.04))',
              border:'1px solid rgba(255,107,0,0.2)',
            }}>
              <div>
                <p style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:36, color:'#ff8c38', lineHeight:1 }}>
                  {analysis.score}
                </p>
                <p style={{ fontSize:12, color:'rgba(255,255,255,0.3)', marginTop:2 }}>Grammar Score</p>
              </div>
              <div style={{ textAlign:'right' }}>
                <p style={{ fontSize:14, color:'rgba(255,255,255,0.6)' }}>
                  {analysis.mistakes.length === 0 ? '✅ Perfect!' : `${analysis.mistakes.length} issue${analysis.mistakes.length>1?'s':''} found`}
                </p>
              </div>
            </div>

            {/* Highlighted original */}
            <div className="card">
              <p style={{ fontSize:11, fontWeight:700, color:'rgba(255,255,255,0.3)', letterSpacing:'0.06em', marginBottom:10 }}>
                YOUR TEXT (MISTAKES HIGHLIGHTED)
              </p>
              <p style={{ fontSize:16, lineHeight:1.8 }}>
                {analysis.original.split(' ').map((word, i) => {
                  const isMistake = analysis.mistakes.some(m => word.toLowerCase().replace(/[.,!?]/g,'') === m.word.toLowerCase());
                  return (
                    <span key={i} className={isMistake ? 'word-err' : ''} style={isMistake ? {} : {color:'rgba(255,255,255,0.75)'}}>{word} </span>
                  );
                })}
              </p>
            </div>

            <FeedbackCard
              corrected={analysis.corrected}
              improved={analysis.improved}
              mistakes={analysis.mistakes.map(m => `"${m.word}" → "${m.correction}": ${m.explanation}`)}
              suggestions={
                language === 'Telugu' ? ['తెలుగులో: వ్యాకరణ నియమాలు పాటించండి', 'Review subject-verb agreement'] :
                language === 'Hindi' ? ['हिंदी में: व्याकरण सुधारें', 'Check tense consistency'] :
                ['Review subject-verb agreement', 'Check tense consistency', 'Verify spelling before sending']
              }
              language={language}
            />

            <button onClick={() => { setAnalysis(null); setTextInput(''); setTranscript(''); }}
              className="btn btn-secondary btn-full">
              🔄 Check Another Text
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function GrammarPage() {
  return <AppProvider><GrammarContent /></AppProvider>;
}
