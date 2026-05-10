'use client';

import { useRouter } from 'next/navigation';
import { AppProvider, useApp } from '@/lib/store';
import { TrendingUp, Clock, Flame, Award, ChevronRight, LogOut, Zap } from 'lucide-react';

const phases = [
  { id:1, emoji:'🎙️', title:'Voice & Clarity', desc:'Exercises, breath work, articulation', href:'/practice', color:'#ff6b00', accent:'rgba(255,107,0,0.15)', days:'Daily' },
  { id:2, emoji:'🤖', title:'AI Conversation', desc:'Live coaching with your AI tutor', href:'/conversation', color:'#4f8ef7', accent:'rgba(79,142,247,0.15)', days:'3×/wk' },
  { id:3, emoji:'📖', title:'Storytelling', desc:'Voice, text & image story builder', href:'/storytelling', color:'#8b5cf6', accent:'rgba(139,92,246,0.15)', days:'2×/wk' },
  { id:4, emoji:'✍️', title:'Grammar Coach', desc:'Real-time error detection & fixes', href:'/grammar', color:'#10b981', accent:'rgba(16,185,129,0.15)', days:'Daily' },
  { id:5, emoji:'💼', title:'Business Comm', desc:'Emails, chat replies, professional tone', href:'/business', color:'#f59e0b', accent:'rgba(245,158,11,0.15)', days:'4×/wk' },
  { id:6, emoji:'📊', title:'Performance', desc:'Analytics, charts, progress reports', href:'/reports', color:'#22d3ee', accent:'rgba(34,211,238,0.15)', days:'Weekly' },
  { id:7, emoji:'🌐', title:'Translator', desc:'Telugu · Hindi · English — word-by-word', href:'/translation', color:'#f43f5e', accent:'rgba(244,63,94,0.15)', days:'Anytime' },
  { id:8, emoji:'🎚️', title:'Voice Modulation', desc:'Analyze pitch, tone, and speed', href:'/modulation', color:'#8b5cf6', accent:'rgba(139,92,246,0.15)', days:'3×/wk' },
  { id:9, emoji:'🗣️', title:'Speaking Flow', desc:'Category-based speaking drills', href:'/speaking', color:'#ff6b00', accent:'rgba(255,107,0,0.15)', days:'Daily' },
];

function DashboardContent() {
  const router = useRouter();
  const { user, sessions } = useApp();

  const avgScore = sessions.length > 0
    ? Math.round(sessions.reduce((a,s) => a + (s.fluency+s.grammar+s.confidence)/3, 0) / sessions.length)
    : 77;
  const totalTime = sessions.reduce((a,s) => a + s.practiceTime, 0);
  const streak = 7;

  return (
    <div style={{minHeight:'100vh', background:'#080810', position:'relative'}}>
      <div className="bg-mesh" />

      {/* ===== NAVBAR ===== */}
      <nav className="top-nav" style={{position:'sticky', top:0, zIndex:100}}>
        <div style={{maxWidth:960, margin:'0 auto', width:'100%', display:'flex', alignItems:'center', gap:12}}>
          <div style={{
            width:36, height:36, borderRadius:10,
            background:'linear-gradient(135deg,#ff6b00,#cc4400)',
            display:'flex', alignItems:'center', justifyContent:'center', fontSize:17,
            boxShadow:'0 0 14px rgba(255,107,0,0.4)',
          }}>🎤</div>
          <span style={{fontFamily:'var(--font-display)', fontWeight:800, fontSize:16, color:'white', flex:1}}>
            AI Coach
          </span>

          {/* Credits */}
          <div className="credit-chip">
            <Zap size={13} />
            {user.credits ?? 50}
          </div>

          {/* Avatar */}
          <div className="avatar" style={{
            width:36, height:36, fontSize:15,
            background:'linear-gradient(135deg, rgba(255,107,0,0.3), rgba(255,107,0,0.1))',
            border:'1px solid rgba(255,107,0,0.3)', boxShadow:'none', cursor:'pointer',
          }}>
            {user.name?.[0]?.toUpperCase() || '?'}
          </div>
        </div>
      </nav>

      <div style={{position:'relative', zIndex:1, maxWidth:960, margin:'0 auto', padding:'28px 20px 64px'}}>

        {/* ===== HERO GREETING ===== */}
        <div style={{marginBottom:32}} className="a-fade-up">
          <p style={{fontSize:14, color:'rgba(255,255,255,0.35)', marginBottom:4, letterSpacing:'0.04em'}}>
            Welcome back 👋
          </p>
          <h1 style={{
            fontFamily:'var(--font-display)', fontSize:'clamp(26px,4vw,36px)',
            fontWeight:900, letterSpacing:'-0.02em', color:'white', marginBottom:8,
          }}>
            {user.name || 'Learner'}
            <span style={{
              display:'inline-block', marginLeft:10, fontSize:'clamp(16px,2.5vw,22px)',
              background:'linear-gradient(135deg,#ff6b00,#ffb347)',
              WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text',
            }}>Let's keep growing! 🚀</span>
          </h1>
          <div style={{display:'flex', alignItems:'center', gap:8}}>
            <span className="lang-pill active">{user.language || 'English'}</span>
            <span className="badge badge-orange">
              <Flame size={11} /> {streak} Day Streak
            </span>
          </div>
        </div>

        {/* ===== SCORE HERO BANNER ===== */}
        <div style={{
          padding:'28px 32px', borderRadius:24, marginBottom:20,
          background:'linear-gradient(135deg, rgba(255,107,0,0.12) 0%, rgba(255,107,0,0.04) 50%, rgba(79,142,247,0.04) 100%)',
          border:'1px solid rgba(255,107,0,0.18)',
          display:'flex', alignItems:'center', justifyContent:'space-between',
          flexWrap:'wrap', gap:20, position:'relative', overflow:'hidden',
        }} className="a-fade-up d-1">
          {/* Background decoration */}
          <div style={{
            position:'absolute', right:0, top:0, bottom:0, width:300,
            background:'radial-gradient(circle at 100% 50%, rgba(255,107,0,0.08) 0%, transparent 70%)',
            pointerEvents:'none',
          }} />
          <div>
            <p style={{fontSize:12, color:'rgba(255,255,255,0.35)', marginBottom:4, letterSpacing:'0.06em', fontWeight:600}}>
              OVERALL PERFORMANCE
            </p>
            <div style={{display:'flex', alignItems:'flex-end', gap:8}}>
              <span className="score-hero">{avgScore}</span>
              <span style={{fontSize:20, color:'rgba(255,255,255,0.3)', marginBottom:6}}>/100</span>
            </div>
            <div style={{
              width:120, height:4, background:'rgba(255,255,255,0.06)', borderRadius:2, marginTop:8, overflow:'hidden',
            }}>
              <div style={{height:'100%', width:`${avgScore}%`, background:'linear-gradient(90deg,#ff6b00,#ffb347)', borderRadius:2, boxShadow:'0 0 8px rgba(255,107,0,0.4)'}} />
            </div>
          </div>
          <div style={{display:'flex', gap:12, flexWrap:'wrap'}}>
            {[
              { icon:<Clock size={16}/>, label:'Practice Time', val:`${Math.round(totalTime/60)}h ${totalTime%60}m`, color:'#4f8ef7' },
              { icon:<Award size={16}/>, label:'Sessions', val:`${sessions.length}`, color:'#10b981' },
              { icon:<TrendingUp size={16}/>, label:'Improvement', val:'+12 pts', color:'#f59e0b' },
            ].map(m => (
              <div key={m.label} style={{
                padding:'14px 18px', borderRadius:16,
                background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.07)',
                minWidth:110,
              }}>
                <div style={{color:m.color, marginBottom:4}}>{m.icon}</div>
                <p style={{fontFamily:'var(--font-display)', fontWeight:800, fontSize:18, color:'white', lineHeight:1}}>{m.val}</p>
                <p style={{fontSize:11, color:'rgba(255,255,255,0.3)', marginTop:3, letterSpacing:'0.04em'}}>{m.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ===== DAILY TIP ===== */}
        <div style={{
          padding:'16px 20px', borderRadius:16, marginBottom:28,
          background:'rgba(255,255,255,0.025)', border:'1px solid rgba(255,255,255,0.06)',
          display:'flex', alignItems:'center', gap:12,
        }} className="a-fade-up d-2">
          <span style={{fontSize:20, flexShrink:0}}>💡</span>
          <p style={{fontSize:14, color:'rgba(255,255,255,0.5)', lineHeight:1.5, flex:1}}>
            <strong style={{color:'rgba(255,255,255,0.75)'}}>Daily tip: </strong>
            Practice speaking for just 10 minutes every morning — it builds neural pathways for confident communication.
          </p>
        </div>

        {/* ===== PHASE GRID ===== */}
        <div style={{marginBottom:12}} className="a-fade-up d-3">
          <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16}}>
            <h2 style={{fontFamily:'var(--font-display)', fontSize:20, fontWeight:800, color:'white'}}>
              Training Phases
            </h2>
            <span style={{fontSize:13, color:'rgba(255,255,255,0.3)', fontWeight:600}}>9 Phases Available</span>
          </div>
          <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(260px,1fr))', gap:12}}>
            {phases.map((p, i) => (
              <button
                key={p.id}
                onClick={() => router.push(p.href)}
                className={`phase-card a-fade-up d-${Math.min(i+1,8)}`}
                style={{textAlign:'left', cursor:'pointer', '--card-glow': p.accent} as React.CSSProperties}
              >
                {/* Phase number */}
                <div style={{
                  position:'absolute', top:14, right:16,
                  fontSize:11, fontWeight:700, color:'rgba(255,255,255,0.2)',
                  fontFamily:'var(--font-display)', letterSpacing:'0.06em',
                }}>
                  PHASE {p.id}
                </div>

                {/* Icon */}
                <div className="phase-icon" style={{background: p.accent, border:`1px solid ${p.color}25`}}>
                  {p.emoji}
                </div>

                {/* Text */}
                <p style={{
                  fontFamily:'var(--font-display)', fontWeight:800, fontSize:16,
                  color:'white', marginBottom:5, letterSpacing:'-0.01em',
                }}>{p.title}</p>
                <p style={{fontSize:13, color:'rgba(255,255,255,0.35)', lineHeight:1.4, marginBottom:14}}>
                  {p.desc}
                </p>

                {/* Footer */}
                <div style={{display:'flex', alignItems:'center', justifyContent:'space-between'}}>
                  <span style={{
                    fontSize:11, fontWeight:700, color: p.color,
                    background:`${p.color}18`, border:`1px solid ${p.color}30`,
                    padding:'3px 10px', borderRadius:999,
                    fontFamily:'var(--font-display)',
                  }}>
                    {p.days}
                  </span>
                  <ChevronRight size={16} style={{color:'rgba(255,255,255,0.2)'}} />
                </div>

                {/* Glow line at top */}
                <div style={{
                  position:'absolute', top:0, left:0, right:0, height:2,
                  background:`linear-gradient(90deg, transparent, ${p.color}50, transparent)`,
                  borderRadius:'inherit inherit 0 0',
                  opacity:0, transition:'opacity 0.3s',
                }} className="phase-top-glow" />
              </button>
            ))}
          </div>
        </div>

        {/* ===== LOGOUT ===== */}
        <div style={{textAlign:'center', marginTop:40}}>
          <button
            onClick={() => router.push('/login')}
            style={{
              display:'inline-flex', alignItems:'center', gap:8,
              padding:'8px 20px', borderRadius:10,
              background:'transparent', border:'none',
              color:'rgba(255,255,255,0.2)', fontSize:13, cursor:'pointer',
              transition:'color 0.2s',
            }}
            onMouseEnter={e => (e.currentTarget.style.color='rgba(255,255,255,0.5)')}
            onMouseLeave={e => (e.currentTarget.style.color='rgba(255,255,255,0.2)')}
          >
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return <AppProvider><DashboardContent /></AppProvider>;
}
