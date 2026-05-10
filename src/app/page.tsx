'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppProvider, useApp } from '@/lib/store';

function SplashContent() {
  const router = useRouter();
  const { user } = useApp();
  const [step, setStep] = useState(0); // 0→hidden, 1→icon, 2→text, 3→sub, 4→nav

  useEffect(() => {
    const t1 = setTimeout(() => setStep(1), 200);
    const t2 = setTimeout(() => setStep(2), 800);
    const t3 = setTimeout(() => setStep(3), 1400);
    const t4 = setTimeout(() => {
      setStep(4);
      const dest = user.isLoggedIn ? (user.onboarded ? '/dashboard' : '/onboarding') : '/login';
      router.push(dest);
    }, 3000);
    return () => [t1,t2,t3,t4].forEach(clearTimeout);
  }, [router, user]);

  return (
    <div className="page" style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:'100vh' }}>
      {/* Animated background */}
      <div className="bg-mesh" />
      <div style={{
        position:'fixed', inset:0, zIndex:0, overflow:'hidden',
        background:'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(255,107,0,0.07) 0%, transparent 70%)',
      }} />
      {/* Orbiting rings */}
      <div style={{position:'fixed', inset:0, display:'flex', alignItems:'center', justifyContent:'center', pointerEvents:'none', zIndex:0}}>
        {[120,180,240].map((r,i) => (
          <div key={i} style={{
            position:'absolute',
            width: r*2, height: r*2,
            borderRadius:'50%',
            border:`1px solid rgba(255,107,0,${0.06-i*0.015})`,
            animation:`spinSlow ${12+i*4}s linear infinite ${i%2===0 ? '' : 'reverse'}`,
          }} />
        ))}
      </div>

      {/* Main content */}
      <div style={{position:'relative', zIndex:1, textAlign:'center', padding:'20px'}}>
        {/* Icon */}
        <div style={{
          display:'flex', justifyContent:'center', marginBottom:32,
          opacity: step >= 1 ? 1 : 0,
          transform: step >= 1 ? 'scale(1) translateY(0)' : 'scale(0.6) translateY(20px)',
          transition: 'all 0.7s cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}>
          <div style={{
            position:'relative',
            width:100, height:100,
            borderRadius:28,
            background:'linear-gradient(135deg, #ff6b00, #cc4400)',
            display:'flex', alignItems:'center', justifyContent:'center',
            fontSize:48,
            boxShadow:'0 0 60px rgba(255,107,0,0.5), 0 0 120px rgba(255,107,0,0.2)',
          }}>
            🎤
            {/* Pulse rings */}
            {[1,2].map(i => (
              <div key={i} style={{
                position:'absolute', inset: i*-12,
                borderRadius: 28+i*12,
                border:`2px solid rgba(255,107,0,${0.25-i*0.08})`,
                animation:`pulseRing ${2+i*0.5}s ease-out infinite ${i*0.4}s`,
              }} />
            ))}
          </div>
        </div>

        {/* Title */}
        <div style={{
          opacity: step >= 2 ? 1 : 0,
          transform: step >= 2 ? 'translateY(0)' : 'translateY(16px)',
          transition: 'all 0.6s cubic-bezier(0, 0, 0.2, 1)',
        }}>
          <h1 style={{
            fontFamily:'var(--font-display)', fontSize:'clamp(28px,5vw,42px)',
            fontWeight:900, lineHeight:1.1, letterSpacing:'-0.02em',
            background:'linear-gradient(135deg, #ff6b00, #ff8c38, #ffb347)',
            WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
            backgroundClip:'text',
          }}>
            AI Communication<br/>Coach
          </h1>
        </div>

        {/* Subtitle + tags */}
        <div style={{
          marginTop:16,
          opacity: step >= 3 ? 1 : 0,
          transform: step >= 3 ? 'translateY(0)' : 'translateY(12px)',
          transition: 'all 0.5s cubic-bezier(0, 0, 0.2, 1) 0.1s',
        }}>
          <p style={{color:'rgba(255,255,255,0.4)', fontSize:16, marginBottom:20}}>
            Speak. Improve. Excel.
          </p>
          <div style={{display:'flex', flexWrap:'wrap', gap:8, justifyContent:'center', marginBottom:32}}>
            {['🎤 Voice AI','📊 Analytics','🌐 Multilingual','💼 Business','📖 Stories'].map(t => (
              <span key={t} style={{
                padding:'5px 14px', borderRadius:999,
                background:'rgba(255,255,255,0.04)',
                border:'1px solid rgba(255,255,255,0.08)',
                fontSize:12, color:'rgba(255,255,255,0.5)',
              }}>{t}</span>
            ))}
          </div>
          {/* Loading bar */}
          <div style={{width:160, height:3, background:'rgba(255,255,255,0.06)', borderRadius:2, margin:'0 auto', overflow:'hidden'}}>
            <div style={{
              height:'100%', width:'100%',
              background:'linear-gradient(90deg, #ff6b00, #ffb347)',
              borderRadius:2,
              animation:'progressFill 2.5s var(--ease-out) both',
            }} />
          </div>
        </div>
      </div>

      {/* Version */}
      <div style={{position:'fixed', bottom:24, left:0, right:0, textAlign:'center', zIndex:1}}>
        <p style={{fontSize:11, color:'rgba(255,255,255,0.15)', letterSpacing:'0.1em'}}>
          WEB APP · v2.0 · AI POWERED
        </p>
      </div>
    </div>
  );
}

export default function SplashPage() {
  return <AppProvider><SplashContent /></AppProvider>;
}
