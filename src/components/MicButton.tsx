'use client';

import { useState, useCallback } from 'react';
import { Mic, MicOff } from 'lucide-react';

interface MicButtonProps {
  onStart?: () => void;
  onStop?: () => void;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

export default function MicButton({ onStart, onStop, size = 'md', label }: MicButtonProps) {
  const [recording, setRecording] = useState(false);

  const sizes = {
    sm: 'w-12 h-12',
    md: 'w-16 h-16',
    lg: 'w-20 h-20',
  };

  const iconSizes = { sm: 18, md: 22, lg: 28 };

  const toggle = useCallback(() => {
    if (recording) {
      setRecording(false);
      onStop?.();
    } else {
      setRecording(true);
      onStart?.();
    }
  }, [recording, onStart, onStop]);

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        id="mic-button"
        onClick={toggle}
        className={`${sizes[size]} mic-btn ${recording ? 'recording' : ''} relative`}
        aria-label={recording ? 'Stop recording' : 'Start recording'}
      >
        {recording ? (
          <MicOff size={iconSizes[size]} className="text-white" />
        ) : (
          <Mic size={iconSizes[size]} className="text-white" />
        )}

        {recording && (
          <span className="absolute inset-0 rounded-full border-2 border-red-400 animate-ping" />
        )}
      </button>

      {label && (
        <span className="text-sm font-medium" style={{ color: recording ? '#ff4d6d' : '#9090a8' }}>
          {recording ? '● Listening...' : label}
        </span>
      )}
    </div>
  );
}
