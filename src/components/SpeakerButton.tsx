'use client';

import { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

interface SpeakerButtonProps {
  text: string;
  language?: string;
  size?: 'sm' | 'md';
}

export default function SpeakerButton({ text, language = 'English', size = 'md' }: SpeakerButtonProps) {
  const [playing, setPlaying] = useState(false);
  const utterRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => () => { window.speechSynthesis.cancel(); }, []);

  const toggle = () => {
    if (playing) {
      window.speechSynthesis.cancel();
      setPlaying(false);
      return;
    }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = language === 'Telugu' ? 'te-IN' : language === 'Hindi' ? 'hi-IN' : 'en-US';
    u.rate = 0.88; u.pitch = 1;
    u.onend = () => setPlaying(false);
    u.onerror = () => setPlaying(false);
    utterRef.current = u;
    setPlaying(true);
    window.speechSynthesis.speak(u);
  };

  const dim = size === 'sm' ? 32 : 38;
  const iconSz = size === 'sm' ? 14 : 16;
  const radius = size === 'sm' ? 9 : 11;

  return (
    <button
      onClick={toggle}
      title={playing ? 'Stop' : 'Listen'}
      style={{
        width:dim, height:dim, borderRadius:radius, flexShrink:0,
        border:`1px solid ${playing ? 'rgba(255,107,0,0.4)' : 'rgba(255,255,255,0.08)'}`,
        background: playing ? 'rgba(255,107,0,0.12)' : 'rgba(255,255,255,0.04)',
        color: playing ? '#ff8c38' : 'rgba(255,255,255,0.35)',
        display:'flex', alignItems:'center', justifyContent:'center',
        cursor:'pointer', transition:'all 0.2s', flexWrap:'nowrap',
      }}
      onMouseEnter={e => {
        if (!playing) {
          e.currentTarget.style.background='rgba(255,107,0,0.1)';
          e.currentTarget.style.borderColor='rgba(255,107,0,0.25)';
          e.currentTarget.style.color='#ff8c38';
        }
      }}
      onMouseLeave={e => {
        if (!playing) {
          e.currentTarget.style.background='rgba(255,255,255,0.04)';
          e.currentTarget.style.borderColor='rgba(255,255,255,0.08)';
          e.currentTarget.style.color='rgba(255,255,255,0.35)';
        }
      }}
    >
      {playing ? <VolumeX size={iconSz} /> : <Volume2 size={iconSz} />}
    </button>
  );
}
