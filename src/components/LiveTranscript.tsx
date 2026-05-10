'use client';

interface LiveTranscriptProps {
  text: string;
  currentWord?: string;
  isListening?: boolean;
  placeholder?: string;
  maxHeight?: string;
}

export default function LiveTranscript({
  text, currentWord = '', isListening = false,
  placeholder = 'Start speaking…',
  maxHeight = '180px',
}: LiveTranscriptProps) {
  const words = text.split(' ').filter(Boolean);
  const lastWord = words[words.length - 1] ?? '';

  return (
    <div style={{
      background:'rgba(255,255,255,0.025)', border:'1px solid rgba(255,255,255,0.07)',
      borderRadius:16, padding:'16px 18px',
      minHeight:72, maxHeight, overflowY:'auto',
      lineHeight:1.8, fontSize:16, position:'relative',
    }}>
      {/* Listening glow border */}
      {isListening && (
        <div style={{
          position:'absolute', inset:0, borderRadius:16,
          boxShadow:'inset 0 0 0 1px rgba(255,107,0,0.35)',
          pointerEvents:'none',
        }} />
      )}

      {!text && !isListening && (
        <p style={{color:'rgba(255,255,255,0.2)', fontStyle:'italic', fontSize:14}}>{placeholder}</p>
      )}

      {!text && isListening && (
        <div style={{display:'flex', alignItems:'center', gap:8}}>
          <WaveformFull />
          <span style={{color:'rgba(255,255,255,0.3)', fontSize:14, fontStyle:'italic'}}>Listening…</span>
        </div>
      )}

      {text && (
        <p style={{color:'rgba(255,255,255,0.85)'}}>
          {words.map((w, i) => {
            const isCurrentWord = i === words.length - 1 && currentWord && isListening;
            return (
              <span key={i}>
                <span style={isCurrentWord ? {
                  textDecoration:'underline', textDecorationColor:'#ff6b00',
                  textDecorationThickness:2, color:'#ff8c38', fontWeight:600,
                } : {}}>
                  {w}
                </span>
                {' '}
              </span>
            );
          })}
          {isListening && (
            <span style={{
              display:'inline-block', width:2, height:18,
              background:'#ff6b00', borderRadius:1, marginLeft:2,
              verticalAlign:'middle', animation:'blink 1s step-end infinite',
            }} />
          )}
        </p>
      )}
    </div>
  );
}

function WaveformFull() {
  return (
    <div style={{display:'flex', alignItems:'center', gap:3, height:28}}>
      {Array.from({length:8}).map((_,i) => (
        <div key={i} style={{
          width:4, height:'100%', borderRadius:2,
          background:'linear-gradient(to top, #ff6b00, #ffb347)',
          transformOrigin:'bottom', transform:'scaleY(0.3)',
          animation:`waveBar 0.7s ease-in-out infinite ${i*0.09}s`,
        }} />
      ))}
    </div>
  );
}
