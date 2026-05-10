'use client';

import { useState, useCallback, useRef } from 'react';
import { AppProvider, useApp } from '@/lib/store';
import Navbar from '@/components/Navbar';
import LiveTranscript from '@/components/LiveTranscript';
import FeedbackCard from '@/components/FeedbackCard';
import SpeakerButton from '@/components/SpeakerButton';
import { getSpeechEngine } from '@/lib/speechEngine';
import { generateBusinessReply } from '@/lib/aiEngine';
import { Mic, MicOff, Copy, Check, Timer } from 'lucide-react';

type ReplyType = 'email' | 'chat' | 'professional';
type ToneType = 'professional' | 'polite' | 'confident' | 'apologetic';

function BusinessContent() {
  const { user } = useApp();
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [inputText, setInputText] = useState('');
  const [currentWord, setCurrentWord] = useState('');
  const [reply, setReply] = useState<ReturnType<typeof generateBusinessReply> | null>(null);
  const [replyTab, setReplyTab] = useState<ReplyType>('email');
  const [tone, setTone] = useState<ToneType>('professional');
  const [elapsed, setElapsed] = useState(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const transcriptRef = useRef('');

  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);

  const startRecording = useCallback(() => {
    setIsRecording(true);
    setTranscript('');
    setElapsed(0);
    timerRef.current = setInterval(() => setElapsed(t => t + 1), 1000);

    const engine = getSpeechEngine();
    engine.setLanguage(user.language || 'English');
    getSpeechEngine().startListening(
      (t, _isFinal) => {
        setTranscript(t);
        const words = t.split(' ');
        setCurrentWord(words[words.length - 1] || '');
      },
      (_err) => {
        setIsRecording(false);
        if (timerRef.current) clearInterval(timerRef.current);
      }
    );
  }, [user.language]);

  const stopRecording = useCallback(() => {
    setIsRecording(false);
    if (timerRef.current) clearInterval(timerRef.current);
    getSpeechEngine().stopListening();
    if (transcriptRef.current) setInputText(transcriptRef.current);
  }, []);

  const { addSession } = useApp();
  const generate = () => {
    const text = inputText || transcript;
    if (!text.trim()) return;
    const result = generateBusinessReply(text, tone);
    setReply(result);

    addSession({
      phase: 5,
      date: new Date().toISOString().split('T')[0],
      fluency: result.corrections.score,
      grammar: result.corrections.score,
      confidence: 85,
      pronunciation: 80,
      bodyLanguage: 75,
      practiceTime: Math.ceil(elapsed / 60) || 1,
    });
  };

  const copyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const formatTime = (s: number) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  const getReplyContent = () => {
    if (!reply) return '';
    if (replyTab === 'email') return reply.email;
    if (replyTab === 'chat') return reply.chat;
    return reply.professional;
  };

  const toneColors: Record<ToneType, string> = {
    professional: 'border-blue-500 bg-blue-500/10 text-blue-400',
    polite: 'border-green-500 bg-green-500/10 text-green-400',
    confident: 'border-orange-500 bg-orange-500/10 text-orange-400',
    apologetic: 'border-purple-500 bg-purple-500/10 text-purple-400',
  };

  const scenarios = [
    { label: '📅 Request meeting', text: 'I need to schedule a meeting with you to discuss the project updates and timeline.' },
    { label: '📋 Task update', text: 'I wanted to inform you that I completed the assigned task and it is ready for review.' },
    { label: '🙏 Apologize delay', text: 'I apologize for the delay in submitting the report. I will complete it by tomorrow morning.' },
    { label: '❓ Clarification', text: 'I am write to ask about the requirements for the new project we discussed last week.' },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <Navbar title="Business Communication" phase={5} />

      <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
        {/* Input section */}
        <div className="card space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-white">Your Message</h3>
            {isRecording && (
              <div className="flex items-center gap-2">
                <span className="live-dot" />
                <Timer size={14} className="text-orange-400" />
                <span className="text-sm font-mono text-orange-400">{formatTime(elapsed)}</span>
              </div>
            )}
          </div>

          {/* Live transcript */}
          {isRecording && (
            <LiveTranscript
              text={transcript}
              currentWord={currentWord}
              isListening={isRecording}
              placeholder="Speak your business message..."
            />
          )}

          {/* Text input */}
          <textarea
            id="business-input"
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            className="input"
            rows={4}
            placeholder="Type or speak your message... e.g., 'I need to schedule a meeting about the project'"
          />

          {/* Quick scenarios */}
          <div>
            <p className="text-xs text-gray-500 mb-2">Quick scenarios:</p>
            <div className="grid grid-cols-2 gap-2">
              {scenarios.map((s, i) => (
                <button key={i} onClick={() => setInputText(s.text)}
                  className="text-left p-2.5 rounded-xl border border-white/8 bg-white/3 text-xs text-gray-400 hover:border-orange-500/30 hover:text-orange-400 transition-all">
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Mic button */}
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center">
              {!isRecording ? (
                <button id="business-mic-btn" onClick={startRecording} className="mic-fab size-md">
                  <Mic size={24} className="text-white relative z-10" />
                </button>
              ) : (
                <button id="business-stop-btn" onClick={stopRecording} className="mic-fab size-md recording">
                  <span className="ring" />
                  <span className="ring-2" />
                  <MicOff size={24} className="text-white relative z-10" />
                </button>
              )}
            </div>
            {isRecording && (
              <div className="waveform">
                {[1,2,3,4,5,6,7,8].map(i => <div key={i} className="wave-bar active" />)}
              </div>
            )}
          </div>

          {/* Tone selector */}
          <div>
            <p className="text-xs text-gray-500 mb-2">Select tone:</p>
            <div className="flex flex-wrap gap-2">
              {(['professional', 'polite', 'confident', 'apologetic'] as ToneType[]).map(t => (
                <button key={t} onClick={() => setTone(t)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-medium capitalize transition-all ${tone === t ? toneColors[t] : 'border-white/10 bg-white/3 text-gray-500 hover:border-white/20'}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          <button id="generate-reply-btn" onClick={generate}
            disabled={!inputText.trim() && !transcript.trim()}
            className="btn btn-primary btn-full disabled:opacity-40 mt-4">
            ✨ Generate Business Replies
          </button>
        </div>

        {/* ===== GENERATED REPLIES ===== */}
        {reply && (
          <div className="space-y-4 animate-fade-in">
            <h3 className="font-display text-xl font-bold text-white">Generated Replies</h3>

            {/* Reply type tabs */}
            <div className="tab-bar">
              {[
                { id: 'email' as const, label: '📧 Email' },
                { id: 'chat' as const, label: '💬 Chat' },
                { id: 'professional' as const, label: '🎯 Professional' },
              ].map(({ id, label }) => (
                <button key={id} onClick={() => setReplyTab(id)} className={`tab-item ${replyTab === id ? 'active' : ''}`}>
                  {label}
                </button>
              ))}
            </div>

            {/* Reply content */}
            <div className="card space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-white capitalize">{replyTab} Reply</span>
                <div className="flex items-center gap-2">
                  <SpeakerButton text={getReplyContent()} size="sm" />
                  <button onClick={() => copyText(getReplyContent(), replyTab)}
                    className="copy-btn">
                    {copiedKey === replyTab ? <><Check size={12} className="text-green-400" /> Copied!</> : <><Copy size={12} /> Copy</>}
                  </button>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-white/3 border border-white/8">
                <p className="text-gray-200 text-sm leading-relaxed whitespace-pre-line">{getReplyContent()}</p>
              </div>

              {/* Tone variations */}
              <div>
                <p className="text-xs text-gray-500 mb-2">Tone variation — <span className="text-orange-400">{tone}</span>:</p>
                <div className="p-3 rounded-xl bg-orange-500/5 border border-orange-500/15">
                  <p className="text-sm text-orange-100">{reply.tones[tone]}</p>
                </div>
              </div>
            </div>

            {/* Grammar corrections */}
            <FeedbackCard
              original={inputText || transcript}
              corrected={reply.corrections.corrected}
              improved={reply.corrections.improved}
              mistakes={reply.corrections.mistakes.map(m => `"${m.word}" → "${m.correction}": ${m.explanation}`)}
              suggestions={['Use formal greetings in emails', 'Be specific about dates and deadlines', 'Close with a clear call-to-action']}
              language={user.language}
            />

            <button onClick={() => { setReply(null); setInputText(''); setTranscript(''); }}
              className="btn btn-secondary btn-full">
              🔄 Generate New Reply
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function BusinessPage() {
  return (
    <AppProvider>
      <BusinessContent />
    </AppProvider>
  );
}
