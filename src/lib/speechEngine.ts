'use client';

// Web Speech API wrapper for speech recognition and synthesis

// ===== SPEECH RECOGNITION =====
export class SpeechEngine {
  private recognition: SpeechRecognition | null = null;
  private synthesis: SpeechSynthesis | null = null;
  private utterance: SpeechSynthesisUtterance | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      const SpeechRecognitionAPI =
        (window as unknown as { SpeechRecognition?: typeof SpeechRecognition; webkitSpeechRecognition?: typeof SpeechRecognition })
          .SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: typeof SpeechRecognition }).webkitSpeechRecognition;

      if (SpeechRecognitionAPI) {
        this.recognition = new SpeechRecognitionAPI();
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.maxAlternatives = 1;
      }
      this.synthesis = window.speechSynthesis;
    }
  }

  isSupported(): boolean {
    return this.recognition !== null;
  }

  isTTSSupported(): boolean {
    return this.synthesis !== null;
  }

  setLanguage(language: 'English' | 'Telugu' | 'Hindi') {
    if (!this.recognition) return;
    const langMap = {
      English: 'en-US',
      Telugu: 'te-IN',
      Hindi: 'hi-IN',
    };
    this.recognition.lang = langMap[language];
  }

  startListening(
    onResult: (transcript: string, isFinal: boolean) => void,
    onError?: (error: string) => void
  ) {
    if (!this.recognition) {
      onError?.('Speech recognition not supported in this browser');
      return;
    }

    this.recognition.onresult = (event: SpeechRecognitionEvent) => {
      let transcript = '';
      let isFinal = false;
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
        if (event.results[i].isFinal) isFinal = true;
      }
      onResult(transcript, isFinal);
    };

    this.recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      onError?.(event.error);
    };

    try {
      this.recognition.start();
    } catch {
      // Already running
    }
  }

  stopListening() {
    try {
      this.recognition?.stop();
    } catch {
      // Ignore errors
    }
  }

  speak(
    text: string,
    language: 'English' | 'Telugu' | 'Hindi' = 'English',
    onWordBoundary?: (word: string, charIndex: number) => void,
    onEnd?: () => void
  ) {
    if (!this.synthesis) return;
    this.stopSpeaking();

    this.utterance = new SpeechSynthesisUtterance(text);
    const langMap = { English: 'en-US', Telugu: 'te-IN', Hindi: 'hi-IN' };
    this.utterance.lang = langMap[language];
    this.utterance.rate = 0.9;
    this.utterance.pitch = 1.05;
    this.utterance.volume = 1;

    if (onWordBoundary) {
      this.utterance.onboundary = (event: SpeechSynthesisEvent) => {
        if (event.name === 'word') {
          const word = text.substring(event.charIndex, event.charIndex + event.charLength);
          onWordBoundary(word, event.charIndex);
        }
      };
    }

    if (onEnd) {
      this.utterance.onend = onEnd;
    }

    // Get voices and pick a natural one
    const voices = this.synthesis.getVoices();
    const preferred = voices.find(v => v.lang === langMap[language] && v.localService);
    if (preferred) this.utterance.voice = preferred;

    this.synthesis.speak(this.utterance);
  }

  stopSpeaking() {
    this.synthesis?.cancel();
    this.utterance = null;
  }

  isSpeaking(): boolean {
    return this.synthesis?.speaking ?? false;
  }
}

// Singleton instance
let engineInstance: SpeechEngine | null = null;

export function getSpeechEngine(): SpeechEngine {
  if (!engineInstance) {
    engineInstance = new SpeechEngine();
  }
  return engineInstance;
}
