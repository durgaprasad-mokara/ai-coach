// AI Engine — Simulates intelligent AI responses for all phases

export interface GrammarResult {
  original: string;
  mistakes: Array<{ word: string; correction: string; explanation: string; type: 'grammar' | 'spelling' | 'structure' }>;
  corrected: string;
  improved: string;
  score: number;
}

export interface TranslationResult {
  original: string;
  translated: string;
  translatedLanguage: string;
  meaning: string;
  explanation: string;
  wordBreakdown: Array<{ word: string; meaning: string }>;
  alternates: string[];
}

export interface StoryResult {
  original: string;
  corrected: string;
  improved: string;
  teluguTranslation: string;
  hindiTranslation: string;
  englishTranslation: string;
  analysis: {
    grammarScore: number;
    flowScore: number;
    vocabularyScore: number;
    mistakes: string[];
    suggestions: string[];
  };
}

export interface BusinessReply {
  email: string;
  chat: string;
  professional: string;
  tones: {
    professional: string;
    polite: string;
    confident: string;
    apologetic: string;
  };
  corrections: GrammarResult;
}

export interface ConversationFeedback {
  correctedSentence: string;
  improvedVersion: string;
  mistakes: string[];
  suggestion: string;
  score: number;
}

export interface PresentationAnalysis {
  overallScore: number;
  fluency: number;
  grammar: number;
  confidence: number;
  speed: string;
  tone: string;
  mistakes: Array<{ original: string; correction: string }>;
  suggestions: string[];
  encouragement: string;
}

export interface VoiceClarityResult {
  clarity: number;
  pronunciation: number;
  fluency: number;
  feedback: string;
  suggestions: string[];
}

export interface VoiceModulationResult {
  pitch: number;
  tone: number;
  clarity: number;
  speed: 'too fast' | 'too slow' | 'balanced';
  score: number;
  tips: string[];
}

export interface SpeakingResult extends GrammarResult {
  fluency: number;
  pacing: string;
}

export interface ScenarioContext {
  id: string;
  title: string;
  icon: string;
  coachIntro: string;
  questions: string[];
  guidance: string[];
}

// ===== GRAMMAR ANALYSIS =====
export function analyzeGrammar(text: string, language: string = 'English'): GrammarResult {
  const words = text.trim().split(/\s+/);
  const mistakes: GrammarResult['mistakes'] = [];

  // Simulate mistake detection
  const commonMistakes: Record<string, { correction: string; explanation: string; type: 'grammar' | 'spelling' | 'structure' }> = {
    'recieve': { correction: 'receive', explanation: "'i' before 'e' except after 'c'", type: 'spelling' },
    'acheive': { correction: 'achieve', explanation: "'i' before 'e' except after 'c'", type: 'spelling' },
    'definately': { correction: 'definitely', explanation: "The correct spelling is 'definitely'", type: 'spelling' },
    'goed': { correction: 'went', explanation: "'Go' has an irregular past tense 'went'", type: 'grammar' },
    'go': { correction: 'going', explanation: "Use 'going' with 'am/is/are' for present continuous", type: 'grammar' },
    'has went': { correction: 'has gone', explanation: "Use past participle 'gone' after 'has'", type: 'grammar' },
    'more better': { correction: 'better', explanation: "'Better' is already comparative — don't use 'more'", type: 'grammar' },
    'i': { correction: 'I', explanation: "The pronoun 'I' is always capitalized", type: 'grammar' },
    'they wasnt': { correction: "they weren't", explanation: "Use 'weren't' (plural) not 'wasn't'", type: 'grammar' },
  };

  words.forEach((word) => {
    const lower = word.toLowerCase().replace(/[.,!?]/g, '');
    if (commonMistakes[lower]) {
      mistakes.push({ word, ...commonMistakes[lower] });
    }
  });

  // Grammar pattern checks
  if (/\bam go\b/i.test(text)) {
    mistakes.push({ word: 'am go', correction: 'am going', explanation: "Use 'going' with 'am' (present continuous)", type: 'grammar' });
  }
  if (/\bi has\b/i.test(text)) {
    mistakes.push({ word: 'I has', correction: 'I have', explanation: "Use 'have' with 'I' (not 'has')", type: 'grammar' });
  }
  if (/\bthey was\b/i.test(text)) {
    mistakes.push({ word: 'they was', correction: 'they were', explanation: "Use 'were' with 'they' (plural subject)", type: 'grammar' });
  }

  const score = Math.max(40, 100 - mistakes.length * 15);

  // Generate corrected text
  let corrected = text;
  mistakes.forEach(m => {
    corrected = corrected.replace(new RegExp(m.word, 'gi'), m.correction);
  });

  // Improved version — add structure and sophistication
  const improved = improveText(corrected);

  return { original: text, mistakes, corrected, improved, score };
}

function improveText(text: string): string {
  if (!text) return text;
  // Capitalize first letter
  let improved = text.charAt(0).toUpperCase() + text.slice(1);
  // Add period if missing
  if (!/[.!?]$/.test(improved)) improved += '.';
  // Replace simple words with better alternatives
  const replacements: Record<string, string> = {
    'good': 'excellent',
    'bad': 'unfavorable',
    'big': 'substantial',
    'small': 'minimal',
    'very': 'particularly',
    'nice': 'remarkable',
    'get': 'obtain',
    'use': 'utilize',
    'help': 'assist',
    'make': 'create',
    'show': 'demonstrate',
  };
  Object.entries(replacements).forEach(([k, v]) => {
    improved = improved.replace(new RegExp(`\\b${k}\\b`, 'gi'), v);
  });
  return improved;
}

// ===== TRANSLATION ENGINE =====
export function translateText(text: string, targetLanguage: 'Telugu' | 'Hindi' | 'English'): TranslationResult {
  const translations: Record<string, Record<string, string>> = {
    'Hello': { Telugu: 'నమస్కారం', Hindi: 'नमस्ते', English: 'Hello' },
    'How are you': { Telugu: 'మీరు ఎలా ఉన్నారు', Hindi: 'आप कैसे हैं', English: 'How are you' },
    'Good morning': { Telugu: 'శుభోదయం', Hindi: 'सुप्रभात', English: 'Good morning' },
    'Thank you': { Telugu: 'ధన్యవాదాలు', Hindi: 'धन्यवाद', English: 'Thank you' },
    'I will get back to you': { Telugu: 'నేను మిమ్మల్ని తిరిగి సంప్రదిస్తాను', Hindi: 'मैं आपसे बाद में संपर्क करूंगा', English: 'I will get back to you' },
    'Please let me know': { Telugu: 'దయచేసి నాకు తెలియజేయండి', Hindi: 'कृपया मुझे बताएं', English: 'Please let me know' },
    'I am going to school': { Telugu: 'నేను పాఠశాలకు వెళ్తున్నాను', Hindi: 'मैं स्कूल जा रहा हूं', English: 'I am going to school' },
  };

  const exactMatch = Object.entries(translations).find(([k]) =>
    text.toLowerCase().includes(k.toLowerCase())
  );

  let translated = '';
  if (exactMatch && exactMatch[1][targetLanguage]) {
    translated = exactMatch[1][targetLanguage];
  } else {
    // Default simulation
    if (targetLanguage === 'Telugu') translated = `[Telugu]: ${text} — నేను ${text.split(' ').slice(0,2).join(' ')}`;
    else if (targetLanguage === 'Hindi') translated = `[Hindi]: ${text} — मैं ${text.split(' ').slice(0,2).join(' ')}`;
    else translated = text;
  }

  const words = text.split(' ');
  const wordBreakdown = words.slice(0, 6).map(w => ({
    word: w,
    meaning: getWordMeaning(w, targetLanguage),
  }));

  return {
    original: text,
    translated,
    translatedLanguage: targetLanguage,
    meaning: `The phrase means: "${text}" — used in everyday communication.`,
    explanation: `This expression is commonly used in ${detectContext(text)} contexts.`,
    wordBreakdown,
    alternates: generateAlternates(text),
  };
}

function getWordMeaning(word: string, lang: string): string {
  const dict: Record<string, Record<string, string>> = {
    'I': { Telugu: 'నేను', Hindi: 'मैं' },
    'you': { Telugu: 'మీరు', Hindi: 'आप' },
    'the': { Telugu: 'ఆ', Hindi: 'वह' },
    'go': { Telugu: 'వెళ్ళు', Hindi: 'जाना' },
    'will': { Telugu: 'చేస్తాను', Hindi: 'करूंगा' },
    'back': { Telugu: 'తిరిగి', Hindi: 'वापस' },
  };
  return dict[word]?.[lang] || word;
}

function detectContext(text: string): string {
  if (/email|reply|meeting|office/.test(text.toLowerCase())) return 'professional';
  if (/hello|hi|how|morning|good/.test(text.toLowerCase())) return 'greeting';
  if (/school|study|learn|class/.test(text.toLowerCase())) return 'educational';
  return 'general';
}

function generateAlternates(text: string): string[] {
  return [
    `${text} (formal version)`,
    text.replace(/I will/, "I'll").replace(/I am/, "I'm"),
  ].filter(a => a !== text);
}

// ===== STORY ANALYSIS =====
export function analyzeStory(story: string): StoryResult {
  const grammarResult = analyzeGrammar(story);
  const sentences = story.split(/[.!?]+/).filter(Boolean);
  const hasBeginning = sentences.length > 0;
  const hasMiddle = sentences.length > 1;
  const hasEnd = sentences.length > 2;

  const flowScore = (hasBeginning ? 30 : 0) + (hasMiddle ? 40 : 0) + (hasEnd ? 30 : 0);
  const vocabScore = Math.min(100, 60 + sentences.length * 5 + story.split(' ').length * 0.5);

  const suggestions: string[] = [];
  if (!hasMiddle) suggestions.push('Add more details to the middle of your story');
  if (!hasEnd) suggestions.push('Include a clear ending or conclusion');
  if (story.split(' ').length < 20) suggestions.push('Try to use more descriptive words');
  if (grammarResult.mistakes.length > 2) suggestions.push('Focus on grammar — check subject-verb agreement');
  suggestions.push('Use time words like "first", "then", "finally" for better flow');

  return {
    original: story,
    corrected: grammarResult.corrected,
    improved: `${grammarResult.improved} The experience was truly memorable and shaped my perspective in many ways.`,
    teluguTranslation: translateText(story, 'Telugu').translated,
    hindiTranslation: translateText(story, 'Hindi').translated,
    englishTranslation: story,
    analysis: {
      grammarScore: grammarResult.score,
      flowScore: Math.min(100, flowScore),
      vocabularyScore: Math.round(vocabScore),
      mistakes: grammarResult.mistakes.map(m => `"${m.word}" → "${m.correction}": ${m.explanation}`),
      suggestions,
    },
  };
}

// ===== BUSINESS REPLY GENERATOR =====
export function generateBusinessReply(input: string, tone: string = 'professional'): BusinessReply {
  const corrections = analyzeGrammar(input);

  const emailReply = `Subject: Re: Your Message

Dear [Name],

Thank you for reaching out. ${corrections.corrected}

I appreciate your patience and will ensure this is addressed promptly. Please feel free to reach out if you need any further assistance.

Best regards,
[Your Name]`;

  const chatReply = `Hi! ${corrections.corrected.split('.')[0]}. Happy to help — let me know if you need anything else! 👍`;

  const professionalReply = `Good day,

I am writing in response to your message. ${corrections.improved}

I look forward to hearing from you.

Warm regards,
[Your Name]`;

  const tones: BusinessReply['tones'] = {
    professional: `${corrections.corrected} I will ensure this is handled efficiently.`,
    polite: `Thank you so much for reaching out! ${corrections.corrected} Please let me know how I can assist further.`,
    confident: `Absolutely. ${corrections.improved} I am confident this will be resolved successfully.`,
    apologetic: `I sincerely apologize for any inconvenience. ${corrections.corrected} I assure you this will be prioritized immediately.`,
  };

  return { email: emailReply, chat: chatReply, professional: professionalReply, tones, corrections };
}

// ===== CONVERSATION FEEDBACK =====
export function generateConversationFeedback(userInput: string): ConversationFeedback {
  const grammar = analyzeGrammar(userInput);

  const suggestions = [
    'Try to elaborate more on your thoughts',
    'Great use of descriptive language!',
    'Consider using more formal vocabulary',
    'Your sentence structure is clear — keep it up!',
    'Try varying your sentence length for better flow',
  ];

  return {
    correctedSentence: grammar.corrected,
    improvedVersion: grammar.improved,
    mistakes: grammar.mistakes.map(m => `"${m.word}" → "${m.correction}"`),
    suggestion: suggestions[Math.floor(Math.random() * suggestions.length)],
    score: grammar.score,
  };
}

// ===== PRESENTATION ANALYSIS =====
export function analyzePresentationText(transcript: string): PresentationAnalysis {
  const words = transcript.split(/\s+/).filter(Boolean);
  const sentences = transcript.split(/[.!?]+/).filter(Boolean);
  const grammar = analyzeGrammar(transcript);

  const wpm = words.length / 2; // Assuming 2 min session
  const speed = wpm < 80 ? 'Too Slow' : wpm > 160 ? 'Too Fast' : 'Balanced';

  return {
    overallScore: Math.min(95, Math.max(45, grammar.score + Math.floor(Math.random() * 15))),
    fluency: Math.min(100, 60 + sentences.length * 3),
    grammar: grammar.score,
    confidence: Math.min(100, 55 + words.length * 0.5),
    speed,
    tone: words.length > 50 ? 'Balanced' : 'Low',
    mistakes: grammar.mistakes.map(m => ({ original: m.word, correction: m.correction })),
    suggestions: [
      'Speak a little slower for better clarity',
      'Use simple, powerful sentences',
      'Maintain consistent tone throughout',
      'Add pauses after key points',
      'Make eye contact with your audience',
    ],
    encouragement: words.length > 30
      ? '🌟 Excellent effort! Your presentation shows strong communication skills!'
      : '💪 Good start! Keep practicing — you\'re improving every session!',
  };
}

// ===== AI COACH QUESTIONS =====
export const coachQuestions = [
  'Tell me about yourself and your communication goals.',
  'What did you do yesterday? Describe your day in detail.',
  'Tell me about a challenge you recently overcame.',
  'What are your strengths in communication?',
  'Describe your dream job or career goals.',
  'Tell me about someone who inspires you.',
  'What do you enjoy doing in your free time?',
  'Describe a time when you had to work as a team.',
];

export const bodyLanguageTips = [
  'Maintain eye contact with your audience 👁️',
  'Sit straight — good posture boosts confidence 🪑',
  'Speak a bit slower for clarity 🎤',
  'Great confidence! Keep it up 👍',
  'Use hand gestures naturally ✋',
  'Smile — it builds connection 😊',
  'Take a breath before starting ✨',
];

// ===== LISTEN & SPEAK SENTENCES =====
export const practicesentences = [
  { telugu: 'నేను ప్రతిరోజు పుస్తకాలు చదువుతాను', english: 'I read books every day' },
  { telugu: 'నా పేరు రాహుల్, నేను హైదరాబాద్‌లో నివసిస్తున్నాను', english: 'My name is Rahul, I live in Hyderabad' },
  { telugu: 'కార్యాలయంలో సమావేశం ఉంది', english: 'There is a meeting in the office' },
  { telugu: 'నేను ఇంగ్లీషు నేర్చుకోవాలనుకుంటున్నాను', english: 'I want to learn English' },
  { telugu: 'ఈ రోజు వాతావరణం చాలా అందంగా ఉంది', english: 'The weather is very beautiful today' },
  { telugu: 'నేను నా సొంత వ్యాపారం ప్రారంభించాలనుకుంటున్నాను', english: 'I want to start my own business' },
  { telugu: 'మీరు నన్ను సహాయం చేయగలిగితే నాకు చాలా సంతోషంగా ఉంటుంది', english: 'I would be very happy if you could help me' },
  { telugu: 'ఈ ప్రాజెక్ట్ సమయానికి పూర్తి చేయాలి', english: 'This project must be completed on time' },
];

// ===== VOICE CLARITY ANALYSIS =====
export function analyzeVoiceClarity(transcript: string): VoiceClarityResult {
  const words = transcript.trim().split(/\s+/).filter(Boolean);
  const length = words.length;

  let feedback = "Excellent clarity!";
  let suggestions: string[] = [];

  if (length < 3) {
    feedback = "Speech not clear enough to analyze.";
    suggestions = ["Speak louder and clearly into the microphone", "Try repeating the sentence again"];
  } else {
    suggestions = ["Keep practicing daily for better results", "Focus on distinct word endings"];
  }

  return {
    clarity: Math.min(100, 70 + (length > 5 ? 20 : 0) + Math.random() * 10),
    pronunciation: Math.min(100, 65 + (length > 4 ? 25 : 0) + Math.random() * 10),
    fluency: Math.min(100, 60 + (length > 6 ? 30 : 0) + Math.random() * 10),
    feedback,
    suggestions
  };
}

// ===== VOICE MODULATION ANALYSIS =====
export function analyzeVoiceModulation(transcript: string, elapsedSeconds: number): VoiceModulationResult {
  const words = transcript.trim().split(/\s+/).filter(Boolean);
  const wpm = (words.length / (elapsedSeconds || 1)) * 60;

  let speed: 'too fast' | 'too slow' | 'balanced' = 'balanced';
  if (wpm > 160) speed = 'too fast';
  else if (wpm < 80 && words.length > 0) speed = 'too slow';

  const tips = [
    "Vary your pitch to emphasize key points",
    "Maintain a steady pace (120-140 WPM)",
    "Use pauses for dramatic effect",
    speed === 'too fast' ? "Slow down to let your audience absorb your message" :
    speed === 'too slow' ? "Try to speak with more energy and pace" : "Your current pace is excellent!"
  ];

  return {
    pitch: 70 + Math.random() * 25,
    tone: 75 + Math.random() * 20,
    clarity: 80 + Math.random() * 15,
    speed,
    score: Math.round(75 + Math.random() * 20),
    tips
  };
}

// ===== CATEGORY SPEAKING ANALYSIS =====
export function analyzeSpeaking(transcript: string, targetText: string): SpeakingResult {
  const grammar = analyzeGrammar(transcript);
  const targetWords = targetText.toLowerCase().replace(/[.,!?]/g, '').split(' ');
  const transcriptWords = transcript.toLowerCase().replace(/[.,!?]/g, '').split(' ');

  let matchCount = 0;
  transcriptWords.forEach(w => {
    if (targetWords.includes(w)) matchCount++;
  });

  const accuracy = (matchCount / (targetWords.length || 1)) * 100;

  return {
    ...grammar,
    fluency: Math.min(100, Math.round(accuracy * 0.8 + Math.random() * 20)),
    pacing: transcriptWords.length > targetWords.length ? 'Fast' : transcriptWords.length < targetWords.length / 2 ? 'Slow' : 'Good'
  };
}

export const speakingCategories = [
  {
    id: 'daily',
    title: 'Daily Conversation',
    icon: '🗣️',
    paragraph: 'Communication is more than just words. It involves active listening, body language, and the ability to express your thoughts clearly. Practicing daily helps build confidence and improves your social interactions.'
  },
  {
    id: 'business',
    title: 'Business Communication',
    icon: '💼',
    paragraph: 'Professional communication requires clarity and conciseness. Whether you are writing an email or presenting in a boardroom, your tone should remain professional and respectful to ensure your message is received effectively.'
  },
  {
    id: 'tech',
    title: 'Tech Topics',
    icon: '💻',
    paragraph: 'The artificial intelligence landscape is changing rapidly. Understanding complex concepts like machine learning and neural networks requires both technical knowledge and the ability to explain them in simple terms to non-experts.'
  },
  {
    id: 'stories',
    title: 'Stories',
    icon: '📖',
    paragraph: 'Once upon a time, in a world where technology and nature coexisted, there was a small village that used solar energy to power their entire community. They lived in harmony, proving that innovation can protect the environment.'
  },
  {
    id: 'interviews',
    title: 'Interviews',
    icon: '🤝',
    paragraph: 'My greatest strength is my ability to adapt to new environments and learn quickly. I have a proven track record of solving complex problems and working effectively within a team to achieve common goals.'
  }
];

// ===== REAL-LIFE SCENARIOS =====
export const scenarioContexts: ScenarioContext[] = [
  {
    id: 'family',
    title: 'Family Conversation',
    icon: '🏠',
    coachIntro: 'Welcome home! Let\'s practice a warm, informal conversation with your family members.',
    questions: [
      'How was your day at work/school today?',
      'What should we have for dinner tonight?',
      'Did you hear about what happened with our neighbors?',
      'Are we still planning to visit grandma this weekend?'
    ],
    guidance: [
      'Use a warm, friendly tone',
      'Informal language is okay here',
      'Share personal anecdotes'
    ]
  },
  {
    id: 'airport',
    title: 'Airport Check-in',
    icon: '✈️',
    coachIntro: 'Hello, welcome to Global Airways. May I see your passport and ticket, please?',
    questions: [
      'Are you checking in any bags today?',
      'Would you prefer a window or an aisle seat?',
      'Do you have any prohibited items in your carry-on?',
      'Your flight is delayed by thirty minutes. Is that a problem for your connection?'
    ],
    guidance: [
      'Keep your answers clear and concise',
      'Use polite formal language',
      'Be prepared to provide specific details'
    ]
  },
  {
    id: 'meeting',
    title: 'Business Meeting',
    icon: '📊',
    coachIntro: 'Thank you all for joining. Let\'s review our quarterly goals and discuss the project timeline.',
    questions: [
      'What are your thoughts on the current project status?',
      'How can we improve our team efficiency next month?',
      'Do you agree with the proposed budget allocation?',
      'What do you believe is our biggest roadblock right now?'
    ],
    guidance: [
      'Use professional vocabulary',
      'Support your opinions with logic',
      'Be respectful but firm'
    ]
  },
  {
    id: 'interview',
    title: 'Job Interview',
    icon: '💼',
    coachIntro: 'Hello! Thank you for coming in today. we\'ve reviewed your resume and are excited to learn more about you.',
    questions: [
      'Can you tell me about yourself and your background?',
      'Why are you interested in this position at our company?',
      'Describe a difficult situation at work and how you handled it.',
      'Where do you see yourself in five years?'
    ],
    guidance: [
      'Highlight your achievements',
      'Maintain professional posture',
      'Connect your skills to the job requirements'
    ]
  }
];
