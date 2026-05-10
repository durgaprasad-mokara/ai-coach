'use client';

import { useState, useEffect } from 'react';
import { AppProvider, useApp } from '@/lib/store';
import Navbar from '@/components/Navbar';
import { Mic, Zap, RefreshCcw, CheckCircle, ChevronRight, Volume2 } from 'lucide-react';
import { getSpeechEngine } from '@/lib/speechEngine';
import { analyzeSpeaking, speakingCategories, SpeakingResult } from '@/lib/aiEngine';
import ScoreRing from '@/components/ScoreRing';
import FeedbackCard from '@/components/FeedbackCard';

function SpeakingContent() {
    const { user, addSession } = useApp();
    const [selectedCategory, setSelectedCategory] = useState(speakingCategories[0]);
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [result, setResult] = useState<SpeakingResult | null>(null);
    const [isSpeaking, setIsSpeaking] = useState(false);

    // Stop listening when component unmounts
    useEffect(() => {
        return () => getSpeechEngine().stopListening();
    }, []);

    const toggleListening = () => {
        if (isListening) {
            getSpeechEngine().stopListening();
            setIsListening(false);
            handleAnalysis();
        } else {
            setTranscript('');
            setResult(null);
            setIsListening(true);
            getSpeechEngine().startListening(
                (text, _isFinal) => setTranscript(text),
                (_error) => {
                    setIsListening(false);
                    handleAnalysis();
                }
            );
        }
    };

    const handleAnalysis = () => {
        if (!transcript.trim()) return;
        const analysis = analyzeSpeaking(transcript, selectedCategory.paragraph);
        setResult(analysis);

        addSession({
            phase: 9,
            date: new Date().toISOString().split('T')[0],
            fluency: analysis.fluency,
            grammar: analysis.score,
            confidence: Math.min(100, analysis.fluency + 10),
            pronunciation: Math.min(100, analysis.fluency + 5),
            bodyLanguage: 70,
            practiceTime: 5,
        });
    };

    const speakText = () => {
        if (isSpeaking) {
            getSpeechEngine().stopSpeaking();
            setIsSpeaking(false);
        } else {
            setIsSpeaking(true);
            getSpeechEngine().speak(
                selectedCategory.paragraph,
                user.language || 'English',
                undefined,
                () => setIsSpeaking(false)
            );
        }
    };

    return (
        <div className="min-h-screen bg-[#0a0a0f]">
            <Navbar title="Speaking Practice" phase={3} />

            <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
                {/* Category Picker */}
                <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                    {speakingCategories.map(cat => (
                        <button
                            key={cat.id}
                            onClick={() => {
                                setSelectedCategory(cat);
                                setResult(null);
                                setTranscript('');
                            }}
                            className={`flex-shrink-0 px-5 py-3 rounded-2xl border transition-all ${selectedCategory.id === cat.id
                                ? 'bg-orange-500/10 border-orange-500/40 text-orange-400 font-bold'
                                : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                                }`}
                        >
                            <span className="mr-2">{cat.icon}</span>
                            {cat.title}
                        </button>
                    ))}
                </div>

                {/* Practice Card */}
                <div className="card space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
                            <Zap size={20} className="text-orange-400" />
                            Practice Paragraph
                        </h2>
                        <button
                            onClick={speakText}
                            className={`p-2 rounded-lg transition-all ${isSpeaking ? 'bg-orange-500 text-white' : 'bg-white/5 text-gray-400 hover:text-white'}`}
                        >
                            <Volume2 size={20} />
                        </button>
                    </div>

                    <div className="p-6 rounded-2xl bg-white/5 border border-white/10 relative">
                        <p className="text-xl text-gray-200 leading-relaxed font-medium italic">
                            &quot;{selectedCategory.paragraph}&quot;
                        </p>
                    </div>

                    <div className="flex flex-col items-center gap-4 py-4">
                        <button
                            onClick={toggleListening}
                            className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${isListening
                                ? 'bg-red-500 shadow-[0_0_30px_rgba(239,68,68,0.5)] animate-pulse'
                                : 'bg-orange-500 shadow-[0_0_30px_rgba(255,107,0,0.4)] hover:scale-105'
                                }`}
                        >
                            {isListening ? <div className="w-6 h-6 bg-white rounded-sm" /> : <Mic size={32} className="text-white" />}
                        </button>
                        <p className={`text-sm font-medium ${isListening ? 'text-red-400' : 'text-gray-500'}`}>
                            {isListening ? 'Listening... Speak now' : 'Tap to start speaking'}
                        </p>
                    </div>

                    {transcript && (
                        <div className="space-y-3 animate-fade-in">
                            <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500">Your Speech</h3>
                            <div className="p-4 rounded-xl bg-orange-500/5 border border-orange-500/20 text-gray-200">
                                {transcript}
                            </div>
                        </div>
                    )}
                </div>

                {/* Results Section */}
                {result && (
                    <div className="space-y-6 animate-fade-up">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="md:col-span-1 card flex flex-col items-center justify-center p-8 space-y-4">
                                <ScoreRing score={result.fluency} label="Fluency" size={140} />
                                <div className="text-center">
                                    <p className="text-sm text-gray-500">Pacing</p>
                                    <p className="font-display font-bold text-white text-lg">{result.pacing}</p>
                                </div>
                            </div>

                            <div className="md:col-span-2 space-y-6">
                                <FeedbackCard
                                    corrected={result.corrected}
                                    improved={result.improved}
                                    mistakes={result.mistakes.map(m => `"${m.word}" → "${m.correction}"`)}
                                    suggestions={[result.fluency > 80 ? "Your fluency is impressive! Work on sophisticated vocabulary now." : "Try speaking with more continuity and fewer pauses."]}
                                />

                                <div className="card bg-green-500/5 border-green-500/20">
                                    <h3 className="font-display font-bold text-green-400 flex items-center gap-2 mb-3">
                                        <CheckCircle size={18} />
                                        Corrected Version
                                    </h3>
                                    <p className="text-gray-300 leading-relaxed">
                                        {result.corrected}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-center">
                            <button
                                onClick={() => {
                                    setResult(null);
                                    setTranscript('');
                                }}
                                className="btn btn-secondary flex items-center gap-2"
                            >
                                <RefreshCcw size={18} />
                                Practice Again
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default function SpeakingPage() {
    return (
        <AppProvider>
            <SpeakingContent />
        </AppProvider>
    );
}
