'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppProvider, useApp } from '@/lib/store';
import { ChevronRight, CheckCircle, ArrowLeft } from 'lucide-react';

const steps = [
  {
    id:'name', title:'What should we call you?', subtitle:'We\'ll personalise your coaching experience',
    icon:'👤',
  },
  {
    id:'category', title:'What\'s your main goal?', subtitle:'Choose your primary area of improvement',
    icon:'🎯',
    options:[
      { value:'professional', label:'Professional Communication', icon:'💼', desc:'Business emails, meetings, presentations' },
      { value:'academic', label:'Academic Excellence', icon:'🎓', desc:'Essays, presentations, debates' },
      { value:'personal', label:'Personal Growth', icon:'🌱', desc:'Confidence, storytelling, conversations' },
      { value:'public', label:'Public Speaking', icon:'🎤', desc:'Stage presence, clarity, impact' },
    ],
  },
  {
    id:'language', title:'Preferred language?', subtitle:'AI will coach and respond in your language',
    icon:'🌐',
    options:[
      { value:'English', label:'English', icon:'🇬🇧', desc:'Global language of business' },
      { value:'Telugu', label:'తెలుగు', icon:'🇮🇳', desc:'South Indian regional language' },
      { value:'Hindi', label:'हिंदी', icon:'🇮🇳', desc:'National language of India' },
    ],
  },
  {
    id:'level', title:'Your current level?', subtitle:'Be honest — we\'ll tailor the difficulty just right',
    icon:'📊',
    options:[
      { value:'beginner', label:'Beginner', icon:'🌱', desc:'Just starting my communication journey' },
      { value:'intermediate', label:'Intermediate', icon:'⚡', desc:'Some experience, want to polish skills' },
      { value:'advanced', label:'Advanced', icon:'🔥', desc:'High performer, want to reach excellence' },
    ],
  },
];

function OnboardingContent() {
  const router = useRouter();
  const { setUser } = useApp();
  const [current, setCurrent] = useState(0);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [language, setLanguage] = useState('');
  const [level, setLevel] = useState('');
  const [finishing, setFinishing] = useState(false);

  const step = steps[current];
  const values = [name, category, language, level];
  const canNext = current === 0 ? name.trim().length > 0 : values[current] !== '';

  const goNext = () => {
    if (current < steps.length - 1) { setCurrent(c => c+1); return; }
    // Finish
    setFinishing(true);
    setUser({
      isLoggedIn: true, onboarded: true,
      name: name.trim(), language: language as 'Telugu'|'English'|'Hindi',
      credits: 50,
    });
    setTimeout(() => router.push('/dashboard'), 1200);
  };
  const goBack = () => { if (current > 0) setCurrent(c => c-1); };

  const opt = (val: string) => {
    if (step.id === 'category') setCategory(val);
    if (step.id === 'language') setLanguage(val);
    if (step.id === 'level') setLevel(val);
  };
  const selected = (val: string) => {
    if (step.id === 'category') return category === val;
    if (step.id === 'language') return language === val;
    if (step.id === 'level')    return level === val;
    return false;
  };

  if (finishing) return (
    <div style={{minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#080810', position:'relative'}}>
      <div className="bg-mesh" />
      <div style={{textAlign:'center', position:'relative', zIndex:1}} className="a-scale-in">
        <div style={{
          width:100, height:100, borderRadius:28,
          background:'linear-gradient(135deg,#ff6b00,#cc4400)',
          display:'flex', alignItems:'center', justifyContent:'center',
          fontSize:50, margin:'0 auto 24px',
          boxShadow:'0 0 60px rgba(255,107,0,0.5)',
          animation:'float 3s ease-in-out infinite',
        }}>🎉</div>
        <h2 style={{fontFamily:'var(--font-display)', fontSize:32, fontWeight:900, color:'white', marginBottom:10}}>
          You&apos;re all set, {name}!
        </h2>
        <p style={{color:'rgba(255,255,255,0.4)', fontSize:16}}>Launching your coaching dashboard…</p>
        <div style={{marginTop:24, width:200, height:3, background:'rgba(255,255,255,0.06)', borderRadius:2, margin:'24px auto 0', overflow:'hidden'}}>
          <div style={{height:'100%', background:'linear-gradient(90deg,#ff6b00,#ffb347)', animation:'progressFill 1s ease both'}} />
        </div>
      </div>
    </div>
  );

  return (
    <div style={{minHeight:'100vh', background:'#080810', position:'relative'}}>
      <div className="bg-mesh" />

      {/* Glow */}
      <div style={{
        position:'fixed', top:'20%', left:'50%', transform:'translateX(-50%)',
        width:500, height:300,
        background:'radial-gradient(circle, rgba(255,107,0,0.06) 0%, transparent 70%)',
        pointerEvents:'none', zIndex:0,
      }} />

      <div style={{position:'relative', zIndex:1, maxWidth:560, margin:'0 auto', padding:'32px 20px 80px', minHeight:'100vh', display:'flex', flexDirection:'column'}}>
        {/* Top bar */}
        <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:40}} className="a-fade-in">
          {current > 0 ? (
            <button onClick={goBack} style={{
              width:38, height:38, borderRadius:11,
              background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.08)',
              display:'flex', alignItems:'center', justifyContent:'center',
              color:'rgba(255,255,255,0.5)', cursor:'pointer',
            }}>
              <ArrowLeft size={16} />
            </button>
          ) : <div />}

          {/* Step dots */}
          <div style={{display:'flex', gap:6, alignItems:'center'}}>
            {steps.map((_,i) => (
              <div key={i} style={{
                height:7, borderRadius:999,
                background: i < current ? '#10b981' : i === current ? '#ff6b00' : 'rgba(255,255,255,0.12)',
                width: i === current ? 28 : 7,
                boxShadow: i === current ? '0 0 8px rgba(255,107,0,0.5)' : i < current ? '0 0 6px rgba(16,185,129,0.4)' : 'none',
                transition:'all 0.4s cubic-bezier(0.34,1.56,0.64,1)',
              }} />
            ))}
          </div>

          <span style={{fontSize:13, color:'rgba(255,255,255,0.25)', fontFamily:'var(--font-display)', fontWeight:600}}>
            {current + 1}/{steps.length}
          </span>
        </div>

        {/* Content */}
        <div style={{flex:1}} key={current} className="a-fade-up">
          {/* Icon */}
          <div style={{
            width:64, height:64, borderRadius:20,
            background:'rgba(255,107,0,0.1)', border:'1px solid rgba(255,107,0,0.2)',
            display:'flex', alignItems:'center', justifyContent:'center',
            fontSize:30, marginBottom:20,
          }}>
            {step.icon}
          </div>

          <h2 style={{fontFamily:'var(--font-display)', fontSize:26, fontWeight:800, color:'white', marginBottom:6, letterSpacing:'-0.02em'}}>
            {step.title}
          </h2>
          <p style={{color:'rgba(255,255,255,0.35)', fontSize:15, marginBottom:28}}>
            {step.subtitle}
          </p>

          {/* Name input */}
          {step.id === 'name' && (
            <div>
              <input
                className="input"
                placeholder="Your full name…"
                value={name}
                onChange={e => setName(e.target.value)}
                onKeyDown={e => e.key==='Enter' && canNext && goNext()}
                style={{fontSize:18, padding:'18px 20px', borderRadius:16}}
                autoFocus
              />
              {name && (
                <p style={{marginTop:10, fontSize:14, color:'rgba(255,107,0,0.7)'}}>
                  Hi {name}! Ready to begin? 👋
                </p>
              )}
            </div>
          )}

          {/* Option cards */}
          {step.options && (
            <div style={{display:'flex', flexDirection:'column', gap:10}}>
              {step.options.map(o => (
                <button
                  key={o.value}
                  onClick={() => opt(o.value)}
                  className={`option-card ${selected(o.value) ? 'selected' : ''}`}
                  style={{position:'relative', overflow:'hidden'}}
                >
                  <span style={{fontSize:26}}>{o.icon}</span>
                  <div>
                    <p style={{fontFamily:'var(--font-display)', fontWeight:700, fontSize:15, color:'white', marginBottom:2}}>
                      {o.label}
                    </p>
                    <p style={{fontSize:13, color:'rgba(255,255,255,0.35)'}}>{o.desc}</p>
                  </div>
                  {selected(o.value) && (
                    <div style={{marginLeft:'auto'}}>
                      <CheckCircle size={20} style={{color:'#ff6b00'}} />
                    </div>
                  )}
                  {selected(o.value) && (
                    <div style={{
                      position:'absolute', inset:0, borderRadius:'inherit',
                      background:'linear-gradient(90deg, rgba(255,107,0,0.08) 0%, transparent 100%)',
                    }} />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Next button */}
        <div style={{marginTop:32, paddingBottom:16}}>
          <button
            onClick={goNext}
            disabled={!canNext}
            className={`btn btn-primary btn-full btn-lg ${!canNext ? '' : ''}`}
            style={{fontSize:16, borderRadius:16, position:'relative', overflow:'hidden'}}
          >
            {current === steps.length - 1 ? '🚀 Start My Journey' : 'Continue'}
            {current < steps.length - 1 && <ChevronRight size={18} />}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  return <AppProvider><OnboardingContent /></AppProvider>;
}
