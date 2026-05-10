'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft, Zap } from 'lucide-react';
import { useApp } from '@/lib/store';

interface NavbarProps {
  title: string;
  phase?: number;
  backHref?: string;
}

const phaseColors: Record<number, string> = {
  1:'#ff6b00', 2:'#4f8ef7', 3:'#8b5cf6',
  4:'#10b981', 5:'#f59e0b', 6:'#22d3ee', 7:'#f43f5e',
  8:'#8b5cf6', 9:'#ff6b00',
};

export default function Navbar({ title, phase, backHref = '/dashboard' }: NavbarProps) {
  const router = useRouter();
  const { user } = useApp();
  const color = phase ? phaseColors[phase] : '#ff6b00';

  return (
    <nav style={{
      position:'sticky', top:0, zIndex:100, height:60,
      background:'rgba(8,8,16,0.75)',
      backdropFilter:'blur(24px) saturate(1.8)',
      WebkitBackdropFilter:'blur(24px) saturate(1.8)',
      borderBottom:'1px solid rgba(255,255,255,0.06)',
    }}>
      <div style={{
        maxWidth:960, margin:'0 auto', height:'100%',
        padding:'0 16px', display:'flex', alignItems:'center', gap:12,
      }}>
        {/* Back */}
        <button
          onClick={() => router.push(backHref)}
          style={{
            width:34, height:34, borderRadius:10,
            background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.07)',
            display:'flex', alignItems:'center', justifyContent:'center',
            color:'rgba(255,255,255,0.5)', cursor:'pointer', flexShrink:0,
            transition:'all 0.2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background='rgba(255,255,255,0.08)'; e.currentTarget.style.color='white'; }}
          onMouseLeave={e => { e.currentTarget.style.background='rgba(255,255,255,0.05)'; e.currentTarget.style.color='rgba(255,255,255,0.5)'; }}
        >
          <ArrowLeft size={15} />
        </button>

        {/* Title */}
        <div style={{flex:1, minWidth:0}}>
          <div style={{display:'flex', alignItems:'center', gap:8}}>
            <span style={{
              fontFamily:'var(--font-display)', fontWeight:800, fontSize:16,
              color:'white', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis',
            }}>{title}</span>
            {phase && (
              <span style={{
                padding:'2px 9px', borderRadius:999, fontSize:11, fontWeight:700,
                background:`${color}18`, border:`1px solid ${color}30`,
                color, flexShrink:0, fontFamily:'var(--font-display)',
                letterSpacing:'0.04em',
              }}>
                Phase {phase}
              </span>
            )}
          </div>
        </div>

        {/* Credits */}
        <div style={{
          display:'flex', alignItems:'center', gap:5,
          padding:'5px 12px', borderRadius:999,
          background:'rgba(255,107,0,0.08)', border:'1px solid rgba(255,107,0,0.18)',
          flexShrink:0,
        }}>
          <Zap size={12} style={{color:'#ff8c38'}} />
          <span style={{fontSize:13, fontWeight:700, color:'#ff8c38', fontFamily:'var(--font-display)'}}>
            {user.credits ?? 50}
          </span>
        </div>
      </div>
    </nav>
  );
}
