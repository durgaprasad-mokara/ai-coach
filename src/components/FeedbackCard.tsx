'use client';

import SpeakerButton from './SpeakerButton';
import { CheckCircle, XCircle, Lightbulb } from 'lucide-react';

interface FeedbackCardProps {
  original?: string;
  corrected?: string;
  improved?: string;
  mistakes?: string[];
  suggestions?: string[];
  language?: string;
}

export default function FeedbackCard({ original, corrected, improved, mistakes=[], suggestions=[], language }: FeedbackCardProps) {
  if (!corrected && !improved && mistakes.length === 0 && suggestions.length === 0) return null;

  return (
    <div style={{display:'flex', flexDirection:'column', gap:12}}>
      {/* Mistakes */}
      {mistakes.length > 0 && (
        <div style={{
          padding:'18px 20px', borderRadius:16,
          background:'rgba(244,63,94,0.06)', border:'1px solid rgba(244,63,94,0.18)',
        }}>
          <div style={{display:'flex', alignItems:'center', gap:8, marginBottom:12}}>
            <XCircle size={16} style={{color:'#f43f5e'}} />
            <span style={{fontFamily:'var(--font-display)', fontWeight:700, fontSize:13, color:'#fb7185', letterSpacing:'0.04em'}}>
              MISTAKES FOUND ({mistakes.length})
            </span>
          </div>
          <div style={{display:'flex', flexDirection:'column', gap:8}}>
            {mistakes.map((m,i) => (
              <div key={i} style={{
                padding:'10px 14px', borderRadius:10,
                background:'rgba(244,63,94,0.07)', border:'1px solid rgba(244,63,94,0.12)',
                fontSize:13, color:'rgba(255,255,255,0.65)', lineHeight:1.5,
              }}>
                → {m}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Corrected */}
      {corrected && (
        <div style={{
          padding:'18px 20px', borderRadius:16,
          background:'rgba(16,185,129,0.06)', border:'1px solid rgba(16,185,129,0.18)',
        }}>
          <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10}}>
            <div style={{display:'flex', alignItems:'center', gap:8}}>
              <CheckCircle size={16} style={{color:'#10b981'}} />
              <span style={{fontFamily:'var(--font-display)', fontWeight:700, fontSize:13, color:'#34d399', letterSpacing:'0.04em'}}>
                CORRECTED
              </span>
            </div>
            <SpeakerButton text={corrected} language={language} size="sm" />
          </div>
          <p style={{fontSize:15, color:'#6ee7b7', lineHeight:1.65}}>{corrected}</p>
        </div>
      )}

      {/* Improved */}
      {improved && (
        <div style={{
          padding:'18px 20px', borderRadius:16,
          background:'rgba(139,92,246,0.06)', border:'1px solid rgba(139,92,246,0.18)',
        }}>
          <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10}}>
            <div style={{display:'flex', alignItems:'center', gap:8}}>
              <span style={{fontSize:14}}>✨</span>
              <span style={{fontFamily:'var(--font-display)', fontWeight:700, fontSize:13, color:'#a78bfa', letterSpacing:'0.04em'}}>
                IMPROVED VERSION
              </span>
            </div>
            <SpeakerButton text={improved} language={language} size="sm" />
          </div>
          <p style={{fontSize:15, color:'#c4b5fd', lineHeight:1.65}}>{improved}</p>
        </div>
      )}

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <div style={{
          padding:'18px 20px', borderRadius:16,
          background:'rgba(245,158,11,0.06)', border:'1px solid rgba(245,158,11,0.18)',
        }}>
          <div style={{display:'flex', alignItems:'center', gap:8, marginBottom:12}}>
            <Lightbulb size={16} style={{color:'#f59e0b'}} />
            <span style={{fontFamily:'var(--font-display)', fontWeight:700, fontSize:13, color:'#fbbf24', letterSpacing:'0.04em'}}>
              TIPS & SUGGESTIONS
            </span>
          </div>
          <div style={{display:'flex', flexDirection:'column', gap:7}}>
            {suggestions.map((s,i) => (
              <div key={i} style={{display:'flex', alignItems:'flex-start', gap:8, fontSize:13, color:'rgba(255,255,255,0.55)', lineHeight:1.5}}>
                <span style={{color:'#f59e0b', marginTop:1, flexShrink:0}}>→</span>
                <span>{s}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
