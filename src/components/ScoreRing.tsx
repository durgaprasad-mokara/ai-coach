'use client';

interface ScoreRingProps {
  score: number;
  size?: number;
  label?: string;
  strokeWidth?: number;
}

export default function ScoreRing({ score, size = 100, label, strokeWidth = 8 }: ScoreRingProps) {
  const s = Math.min(100, Math.max(0, Math.round(score)));
  const r = (size - strokeWidth * 2) / 2;
  const circ = 2 * Math.PI * r;
  const dash = circ - (s / 100) * circ;
  const color = s >= 80 ? '#10b981' : s >= 60 ? '#ff6b00' : s >= 40 ? '#f59e0b' : '#f43f5e';

  return (
    <div style={{ position:'relative', display:'inline-flex', alignItems:'center', justifyContent:'center', width:size, height:size }}>
      <svg width={size} height={size} style={{ transform:'rotate(-90deg)', position:'absolute' }}>
        {/* Track */}
        <circle
          cx={size/2} cy={size/2} r={r}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={strokeWidth}
        />
        {/* Progress */}
        <circle
          cx={size/2} cy={size/2} r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={dash}
          style={{
            transition:'stroke-dashoffset 1s cubic-bezier(0,0,0.2,1)',
            filter:`drop-shadow(0 0 6px ${color}80)`,
          }}
        />
        {/* Glow arc */}
        <circle
          cx={size/2} cy={size/2} r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth * 2.5}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={dash}
          opacity={0.1}
          style={{ transition:'stroke-dashoffset 1s cubic-bezier(0,0,0.2,1)' }}
        />
      </svg>
      {/* Text center */}
      <div style={{ textAlign:'center', zIndex:1 }}>
        <p style={{
          fontFamily:'var(--font-display)', fontWeight:900,
          fontSize: size > 100 ? size * 0.24 : size * 0.28,
          lineHeight:1, color: color,
          letterSpacing:'-0.03em',
        }}>{s}</p>
        {label && (
          <p style={{
            fontSize: size > 100 ? 11 : 10,
            color:'rgba(255,255,255,0.3)', marginTop:2,
            fontWeight:600, letterSpacing:'0.04em',
          }}>{label}</p>
        )}
      </div>
    </div>
  );
}
