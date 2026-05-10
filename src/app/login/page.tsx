'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppProvider, useApp } from '@/lib/store';
import { Globe2, Mic, Globe, BarChart3, Shield, Zap, ArrowRight, CheckCircle } from 'lucide-react';

const features = [
  { icon: <Mic size={18} />, label: 'Voice AI', desc: 'Real-time speech coaching', color: '#ff6b00' },
  { icon: <Globe size={18} />, label: 'Multilingual', desc: 'Telugu, Hindi & English', color: '#4f8ef7' },
  { icon: <BarChart3 size={18} />, label: 'Analytics', desc: 'Track every session', color: '#10b981' },
  { icon: <Zap size={18} />, label: 'Instant AI', desc: 'Zero-latency feedback', color: '#8b5cf6' },
];

const proofPoints = [
  '7 complete training phases',
  'Real-time voice recognition',
  'Multilingual AI feedback',
  'Presentation scoring',
];

function LoginContent() {
  const router = useRouter();
  const { setUser } = useApp();
  const [loading, setLoading] = useState(false);

  const handleLogin = () => {
    setLoading(true);
    setTimeout(() => {
      const saved = localStorage.getItem('ai-coach-user');
      const onboarded = saved && JSON.parse(saved).onboarded;
      setUser({ isLoggedIn: true });
      setTimeout(() => router.push(onboarded ? '/dashboard' : '/onboarding'), 400);
    }, 1600);
  };

  const handleDemo = () => {
    setUser({ isLoggedIn: true, name: 'Demo User', credits: 50 });
    router.push('/onboarding');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', position: 'relative', background: '#080810' }}>
      <div className="bg-mesh" />

      {/* ===== LEFT HERO PANEL ===== */}
      <div style={{
        display: 'none', // shown via media query override below
        width: '48%', position: 'relative', overflow: 'hidden',
        padding: '48px',
        flexDirection: 'column', justifyContent: 'space-between',
      }} className="login-hero">
        {/* Gradient bg */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(145deg, rgba(255,107,0,0.15) 0%, rgba(255,107,0,0.03) 50%, transparent 100%)',
          borderRight: '1px solid rgba(255,107,0,0.12)',
        }} />
        {/* Grid overlay */}
        <div style={{
          position: 'absolute', inset: 0, opacity: 0.6,
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.025) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.025) 1px,transparent 1px)',
          backgroundSize: '48px 48px',
        }} />
        {/* Glow spot */}
        <div style={{
          position: 'absolute', top: '30%', left: '20%',
          width: 320, height: 320, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,107,0,0.2) 0%, transparent 70%)',
          filter: 'blur(40px)',
        }} />

        {/* Logo */}
        <div style={{ position: 'relative', zIndex: 1 }} className="a-fade-up">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            <div style={{
              width: 42, height: 42, borderRadius: 13,
              background: 'linear-gradient(135deg,#ff6b00,#cc4400)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
              boxShadow: '0 0 20px rgba(255,107,0,0.4)',
            }}>🎤</div>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, color: 'white' }}>
              AI Communication Coach
            </span>
          </div>
          <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.1em' }}>
            POWERED BY ADVANCED AI
          </span>
        </div>

        {/* Main copy */}
        <div style={{ position: 'relative', zIndex: 1 }} className="a-fade-up d-2">
          <h2 style={{
            fontFamily: 'var(--font-display)', fontSize: 'clamp(28px,3vw,42px)',
            fontWeight: 900, lineHeight: 1.15, letterSpacing: '-0.02em', marginBottom: 16, color: 'white',
          }}>
            Master Communication.<br />
            <span style={{
              background: 'linear-gradient(135deg, #ff6b00, #ffb347)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
            }}>Transform Your Life.</span>
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 16, lineHeight: 1.7, maxWidth: 360, marginBottom: 32 }}>
            Join thousands who improved their speaking, writing, and confidence with AI-powered real-time coaching.
          </p>

          {/* Proof points */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 40 }}>
            {proofPoints.map(p => (
              <div key={p} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <CheckCircle size={15} style={{ color: '#ff6b00', flexShrink: 0 }} />
                <span style={{ fontSize: 14, color: 'rgba(255,255,255,0.6)' }}>{p}</span>
              </div>
            ))}
          </div>

          {/* Feature mini-cards */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {features.map(f => (
              <div key={f.label} style={{
                padding: '14px',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: 14,
                display: 'flex', alignItems: 'center', gap: 10,
              }}>
                <div style={{
                  width: 34, height: 34, borderRadius: 10, flexShrink: 0,
                  background: `rgba(${f.label === 'Voice AI' ? '255,107,0' : f.label === 'Multilingual' ? '79,142,247' : f.label === 'Analytics' ? '16,185,129' : '139,92,246'},0.15)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: f.color,
                }}>
                  {f.icon}
                </div>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 700, color: 'white', fontFamily: 'var(--font-display)' }}>{f.label}</p>
                  <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom security note */}
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 8 }} className="a-fade-up d-3">
          <Shield size={14} style={{ color: 'rgba(255,255,255,0.3)' }} />
          <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)' }}>End-to-end encrypted · GDPR compliant</span>
        </div>
      </div>

      {/* ===== RIGHT SIGN-IN PANEL ===== */}
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '32px 24px', position: 'relative', zIndex: 1,
      }}>
        <div style={{ width: '100%', maxWidth: 440 }} className="a-fade-up">
          {/* Mobile header */}
          <div style={{ textAlign: 'center', marginBottom: 32 }} className="login-mobile-header">
            <div style={{
              width: 64, height: 64, borderRadius: 20,
              background: 'linear-gradient(135deg,#ff6b00,#cc4400)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 30, margin: '0 auto 12px',
              boxShadow: '0 0 40px rgba(255,107,0,0.4)',
            }}>🎤</div>
            <h1 style={{
              fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 900,
              background: 'linear-gradient(135deg,#ff6b00,#ffb347)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
            }}>AI Communication Coach</h1>
          </div>

          {/* Platform badge */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 28 }}>
            <span style={{
              padding: '6px 16px', borderRadius: 999,
              background: 'rgba(255,107,0,0.1)', border: '1px solid rgba(255,107,0,0.2)',
              fontSize: 12, fontWeight: 700, color: '#ff8c38', letterSpacing: '0.06em',
              fontFamily: 'var(--font-display)',
            }}>🌐 WEB APP PLATFORM</span>
          </div>

          {/* Heading */}
          <div style={{ marginBottom: 28 }}>
            <h2 style={{
              fontFamily: 'var(--font-display)', fontSize: 30, fontWeight: 900,
              letterSpacing: '-0.02em', color: 'white', marginBottom: 6,
            }}>Welcome Back 👋</h2>
            <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 15 }}>
              Sign in to continue your coaching journey
            </p>
          </div>

          {/* Google button */}
          <button
            id="google-login-btn"
            onClick={handleLogin}
            disabled={loading}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: 12, padding: '16px 24px', borderRadius: 16,
              background: loading ? 'rgba(255,255,255,0.8)' : 'white',
              border: 'none', cursor: loading ? 'wait' : 'pointer',
              fontWeight: 700, fontSize: 16, color: '#1a1a2e',
              boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
              transition: 'all 0.25s', marginBottom: 14,
              fontFamily: 'var(--font-display)',
              opacity: loading ? 0.8 : 1,
            }}
            onMouseEnter={e => !loading && ((e.target as HTMLElement).style.transform = 'translateY(-2px)')}
            onMouseLeave={e => ((e.target as HTMLElement).style.transform = 'translateY(0)')}
          >
            {loading ? (
              <div style={{
                width: 20, height: 20, border: '2.5px solid rgba(26,26,46,0.3)',
                borderTopColor: '#1a1a2e', borderRadius: '50%',
                animation: 'spinSlow 0.7s linear infinite',
              }} />
            ) : (
              <Globe2 size={22} style={{ color: '#4285f4' }} />
            )}
            {loading ? 'Signing you in…' : 'Continue with Google'}
          </button>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.25)', fontWeight: 500 }}>OR</span>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
          </div>

          {/* Demo button */}
          <button
            id="demo-login-btn"
            onClick={handleDemo}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: 10, padding: '15px 24px', borderRadius: 16,
              background: 'rgba(255,107,0,0.08)', border: '1px solid rgba(255,107,0,0.25)',
              cursor: 'pointer', fontWeight: 700, fontSize: 15,
              color: '#ff8c38', fontFamily: 'var(--font-display)',
              transition: 'all 0.25s', marginBottom: 32,
            }}
            onMouseEnter={e => {
              const el = e.currentTarget;
              el.style.background = 'rgba(255,107,0,0.14)';
              el.style.borderColor = 'rgba(255,107,0,0.45)';
              el.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={e => {
              const el = e.currentTarget;
              el.style.background = 'rgba(255,107,0,0.08)';
              el.style.borderColor = 'rgba(255,107,0,0.25)';
              el.style.transform = 'translateY(0)';
            }}
          >
            🚀 Try Demo — No Sign-in Required
            <ArrowRight size={16} />
          </button>

          {/* Stats row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 24 }}>
            {[{ v: '10K+', l: 'Learners' }, { v: '7', l: 'AI Phases' }, { v: '3', l: 'Languages' }].map(s => (
              <div key={s.l} style={{
                textAlign: 'center', padding: '14px 8px',
                background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: 14,
              }}>
                <p style={{
                  fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 20,
                  background: 'linear-gradient(135deg,#ff6b00,#ffb347)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                }}>{s.v}</p>
                <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', marginTop: 2 }}>{s.l}</p>
              </div>
            ))}
          </div>

          <p style={{ textAlign: 'center', fontSize: 12, color: 'rgba(255,255,255,0.2)', lineHeight: 1.6 }}>
            By continuing, you agree to our Terms of Service & Privacy Policy
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return <AppProvider><LoginContent /></AppProvider>;
}
