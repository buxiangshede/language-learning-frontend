export type ProficiencyLevel = 'beginner' | 'intermediate' | 'advanced'
export type SpeakingFocus = 'fluency' | 'accuracy' | 'confidence'
export type TranslationTone = 'formal' | 'neutral' | 'friendly' | 'concise'

export interface PracticeRequest {
  language: string
  nativeLanguage: string
  proficiency: ProficiencyLevel
  focus: SpeakingFocus
  prompt?: string
  audioBase64?: string
  transcript?: string
}

export type PracticeScoreKey = 'grammar' | 'pronunciation' | 'fluency'

export interface PracticeScoreDetail {
  score: number
  explanation: string
}

export interface PracticeFeedback {
  summary: string
  followUpQuestion: string
  transcript?: string
  scores: Record<PracticeScoreKey, PracticeScoreDetail>
  notes: Array<{
    title: string
    items: string[]
  }>
  practice: {
    pronunciationDrill: string
    speakingPrompt: string
    encouragement: string
  }
  pronunciationIssues: string[]
  grammarIssues: string[]
  correctedResponse: string
}

export interface VocabularyRequest {
  language: string
  word: string
}

export interface VocabularyEntry {
  word: string
  ipa?: string
  phoneticSpelling?: string
  partOfSpeech?: string
  definition: string
  example: string
  synonyms?: string[]
}

export interface VocabularyResponse {
  entry: VocabularyEntry
  relatedWords: string[]
}

export interface TranslationRequest {
  text: string
  scene?: string
  tone?: TranslationTone
}

export interface TranslationResponse {
  translation: string
  explanation: string
  alternatives: string[]
  glossary: Array<{
    term: string
    meaning: string
    note?: string
  }>
}
