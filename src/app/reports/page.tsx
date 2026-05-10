'use client';

import { useState } from 'react';
import { AppProvider, useApp, SessionData } from '@/lib/store';
import Navbar from '@/components/Navbar';
import ScoreRing from '@/components/ScoreRing';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { TrendingUp, TrendingDown, Minus, Zap, Target, Clock } from 'lucide-react';

type ReportTab = 'daily' | 'weekly' | 'monthly' | 'overall';

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ color: string; name: string; value: number }>; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="p-3 rounded-xl border bg-[#16161f] border-orange-500/30 text-sm">
        <p className="text-gray-400 mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }} className="font-semibold">{p.name}: {p.value}</p>
        ))}
      </div>
    );
  }
  return null;
};

function ReportsContent() {
  const { sessions, user } = useApp();
  const [tab, setTab] = useState<ReportTab>('weekly');

  const today = new Date().toISOString().split('T')[0];
  const last7 = sessions.slice(-7);
  const last30 = sessions.slice(-30);

  // Daily stats
  const todaySessions = sessions.filter(s => s.date === today);
  const dailyAvg = todaySessions.length > 0
    ? Math.round(todaySessions.reduce((a, s) => a + (s.fluency + s.grammar + s.confidence) / 3, 0) / todaySessions.length)
    : 0;

  // Weekly stats
  const weeklyAvg = last7.length > 0
    ? Math.round(last7.reduce((a, s) => a + (s.fluency + s.grammar + s.confidence) / 3, 0) / last7.length)
    : 0;

  // Monthly stats
  const monthlyAvg = last30.length > 0
    ? Math.round(last30.reduce((a, s) => a + (s.fluency + s.grammar + s.confidence) / 3, 0) / last30.length)
    : 0;

  const totalTime = sessions.reduce((a, s) => a + s.practiceTime, 0);

  // Chart data
  const weekChartData = last7.map((s) => ({
    date: new Date(s.date).toLocaleDateString('en', { weekday: 'short' }),
    Fluency: Math.round(s.fluency),
    Grammar: Math.round(s.grammar),
    Confidence: Math.round(s.confidence),
  }));

  const monthChartData = last30.map((s, i) => ({
    day: `D${i + 1}`,
    Score: Math.round((s.fluency + s.grammar + s.confidence) / 3),
  }));

  // Overall stats
  const firstScore = sessions.length > 0 ? Math.round((sessions[0].fluency + sessions[0].grammar + sessions[0].confidence) / 3) : 0;
  const lastScore = sessions.length > 0 ? Math.round((sessions[sessions.length - 1].fluency + sessions[sessions.length - 1].grammar + sessions[sessions.length - 1].confidence) / 3) : 0;
  const improvement = lastScore - firstScore;

  const getPhaseLabel = (p: number) => ['', 'Practice', 'Conversation', 'Storytelling', 'Grammar', 'Business', 'Reports', 'Translation'][p] || `Phase ${p}`;

  const phaseData = [1, 2, 3, 4, 5, 6, 7].map(p => {
    const pSessions = sessions.filter(s => s.phase === p);
    const avg = pSessions.length > 0
      ? Math.round(pSessions.reduce((a, s) => a + (s.fluency + s.grammar + s.confidence) / 3, 0) / pSessions.length)
      : Math.floor(40 + Math.random() * 40);
    return { phase: getPhaseLabel(p), score: avg };
  });

  const metricCards = [
    { label: 'Overall Avg', value: `${weeklyAvg}`, sub: '/100', icon: <Target size={18} className="text-orange-400" />, color: 'text-orange-400' },
    { label: 'Total Practice', value: `${Math.round(totalTime / 60)}h`, sub: `${totalTime % 60}m`, icon: <Clock size={18} className="text-blue-400" />, color: 'text-blue-400' },
    { label: 'Sessions', value: `${sessions.length}`, sub: 'total', icon: <Zap size={18} className="text-yellow-400" />, color: 'text-yellow-400' },
    { label: 'Growth', value: `+${improvement}`, sub: 'points', icon: improvement >= 0 ? <TrendingUp size={18} className="text-green-400" /> : <TrendingDown size={18} className="text-red-400" />, color: improvement >= 0 ? 'text-green-400' : 'text-red-400' },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <Navbar title="Performance Reports" phase={6} />

      <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        {/* Metric cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {metricCards.map((m, i) => (
            <div key={i} className={`card p-4 animate-fade-in stagger-${i + 1}`}>
              <div className="flex items-center gap-2 mb-2">{m.icon}</div>
              <p className={`font-display text-2xl font-bold ${m.color}`}>{m.value}<span className="text-sm font-normal text-gray-500 ml-1">{m.sub}</span></p>
              <p className="text-xs text-gray-500">{m.label}</p>
            </div>
          ))}
        </div>

        {/* Tab selector */}
        <div className="tab-container">
          {([
            { id: 'daily', label: '📅 Daily' },
            { id: 'weekly', label: '📆 Weekly' },
            { id: 'monthly', label: '🗓️ 30-Day' },
            { id: 'overall', label: '📊 Overall' },
          ] as const).map(({ id, label }) => (
            <button key={id} onClick={() => setTab(id)} className={`tab-btn ${tab === id ? 'active' : ''}`}>
              {label}
            </button>
          ))}
        </div>

        {/* ===== DAILY ===== */}
        {tab === 'daily' && (
          <div className="space-y-4 animate-fade-in">
            <div className="card text-center py-8">
              <ScoreRing score={dailyAvg || 0} size={120} label="Today's Score" />
              <div className="grid grid-cols-3 gap-4 mt-6">
                {[
                  { label: 'Sessions Today', value: todaySessions.length },
                  { label: 'Practice Time', value: `${todaySessions.reduce((a, s) => a + s.practiceTime, 0)}m` },
                  { label: 'Best Score', value: todaySessions.length > 0 ? Math.max(...todaySessions.map(s => Math.round((s.fluency + s.grammar) / 2))) : 0 },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <p className="font-display text-xl font-bold text-white">{value}</p>
                    <p className="text-xs text-gray-500">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <h3 className="font-display font-bold text-white mb-2">Today's Activities</h3>
              {todaySessions.length > 0 ? (
                todaySessions.map((s: SessionData, i: number) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                    <span className="text-sm text-gray-400">{getPhaseLabel(s.phase)}</span>
                    <span className="text-sm font-bold text-orange-400">{Math.round((s.fluency + s.grammar + s.confidence) / 3)}/100</span>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-600">
                  <p className="text-4xl mb-2">📊</p>
                  <p>No sessions today. Start practicing!</p>
                </div>
              )}
            </div>

            <div className="card">
              <h3 className="font-display font-bold text-white mb-3">💡 AI Improvement Plan</h3>
              <ul className="space-y-2">
                {['Practice voice exercises for 10 minutes', 'Focus on grammar corrections from your last session', 'Try the storytelling module for creativity'].map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-400">
                    <span className="text-orange-400 mt-0.5">→</span> {tip}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* ===== WEEKLY ===== */}
        {tab === 'weekly' && (
          <div className="space-y-4 animate-fade-in">
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-bold text-white">Weekly Progress (Last 7 Days)</h3>
                <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-green-500/10 border border-green-500/20">
                  <TrendingUp size={12} className="text-green-400" />
                  <span className="text-xs text-green-400 font-medium">Improving</span>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={weekChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="date" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Line type="monotone" dataKey="Fluency" stroke="#FF6B00" strokeWidth={2} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="Grammar" stroke="#60a5fa" strokeWidth={2} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="Confidence" stroke="#22d3a4" strokeWidth={2} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {['fluency', 'grammar', 'confidence', 'pronunciation'].map(metric => {
                const vals = last7.map(s => s[metric as keyof SessionData] as number);
                const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
                const trend = vals[vals.length - 1] > vals[0];
                return (
                  <div key={metric} className="card p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-400 capitalize">{metric}</span>
                      {trend ? <TrendingUp size={14} className="text-green-400" /> : <Minus size={14} className="text-gray-500" />}
                    </div>
                    <p className="font-display text-2xl font-bold gradient-text">{avg}</p>
                    <div className="progress-bar mt-2">
                      <div className="progress-bar-fill" style={{ width: `${avg}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ===== 30-DAY ===== */}
        {tab === 'monthly' && (
          <div className="space-y-4 animate-fade-in">
            <div className="card">
              <h3 className="font-display font-bold text-white mb-4">30-Day Score Trend</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={monthChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="day" tick={{ fontSize: 10 }} />
                  <YAxis domain={[0, 100]} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="Score" fill="#FF6B00" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Start Score', value: firstScore },
                { label: 'Current Score', value: lastScore },
                { label: '30-Day Avg', value: monthlyAvg },
              ].map(({ label, value }) => (
                <div key={label} className="card p-4 text-center">
                  <p className="font-display text-2xl font-bold gradient-text">{value}</p>
                  <p className="text-xs text-gray-500 mt-1">{label}</p>
                </div>
              ))}
            </div>

            <div className="card">
              <h3 className="font-display font-bold text-white mb-3">Total Practice Time Breakdown</h3>
              <div className="space-y-2">
                {['Phase 1 (Voice)', 'Phase 2 (Conversation)', 'Phase 3 (Storytelling)', 'Phase 4 (Grammar)', 'Phase 5 (Business)'].map((phase, i) => {
                  const pTime = Math.floor(totalTime * [0.25, 0.2, 0.15, 0.25, 0.15][i]);
                  return (
                    <div key={phase} className="flex items-center gap-3">
                      <span className="text-xs text-gray-500 w-36">{phase}</span>
                      <div className="flex-1 progress-bar">
                        <div className="progress-bar-fill" style={{ width: `${(pTime / totalTime) * 100}%` }} />
                      </div>
                      <span className="text-xs text-gray-400 w-12 text-right">{pTime}m</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ===== OVERALL ===== */}
        {tab === 'overall' && (
          <div className="space-y-4 animate-fade-in">
            <div className="card text-center space-y-4">
              <h3 className="font-display text-xl font-bold text-white">Overall Communication Score</h3>
              <ScoreRing score={weeklyAvg} size={140} label={`${user.name || 'Your'} Score`} />
              <div className="flex items-center justify-center gap-1.5 text-green-400">
                <TrendingUp size={16} />
                <span className="text-sm font-semibold">+{improvement} points improvement from start</span>
              </div>
            </div>

            {/* Phase performance */}
            <div className="card">
              <h3 className="font-display font-bold text-white mb-4">Performance by Phase</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={phaseData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis type="number" domain={[0, 100]} />
                  <YAxis type="category" dataKey="phase" width={90} tick={{ fontSize: 11 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="score" fill="#FF6B00" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* AI Narrative */}
            <div className="card space-y-3">
              <h3 className="font-display font-bold text-white">🤖 AI Coach Analysis</h3>
              <div className="p-4 rounded-xl bg-orange-500/5 border border-orange-500/15">
                <p className="text-sm text-gray-300 leading-relaxed">
                  &quot;{user.name || 'You'} has demonstrated remarkable progress over the training period. 
                  Your grammar scores have improved significantly, and your confidence levels are trending upward. 
                  Continue focusing on storytelling and presentation skills to reach your full potential. 
                  Your consistency in practice is your greatest strength!&quot;
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-semibold text-white">Key Strengths:</p>
                {['Consistent practice schedule', 'Improving grammar accuracy', 'Growing vocabulary range'].map((s, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-green-400">
                    <span>✅</span> {s}
                  </div>
                ))}
                <p className="text-sm font-semibold text-white mt-3">Focus Areas:</p>
                {['Pronunciation clarity', 'Speaking confidence', 'Storytelling flow'].map((s, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-yellow-400">
                    <span>💡</span> {s}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Motivation */}
        <div className="card border-orange-500/20 bg-orange-500/5 text-center py-6">
          <p className="text-2xl mb-2">🌟</p>
          <p className="font-display font-bold text-white text-lg">Keep Going!</p>
          <p className="text-sm text-gray-400 mt-1 max-w-sm mx-auto">
            Every conversation is a step forward. Consistency is the key to mastering communication.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function ReportsPage() {
  return (
    <AppProvider>
      <ReportsContent />
    </AppProvider>
  );
}
