import type {
  PracticeFeedback,
  PracticeRequest,
  TranslationRequest,
  TranslationResponse,
  VocabularyRequest,
  VocabularyResponse,
} from '../types/language'
import { env } from './env'

const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
}

const clone = <T,>(value: T): T => {
  if (typeof structuredClone === 'function') {
    return structuredClone(value)
  }
  return JSON.parse(JSON.stringify(value)) as T
}

async function requestOrFallback<T>(
  path: string,
  payload: unknown,
  fallback: T,
): Promise<T> {
  if (env.useMocks) {
    return clone(fallback)
  }

  try {
    const response = await fetch(`${env.apiBase}${path}`, {
      method: 'POST',
      headers: DEFAULT_HEADERS,
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(errorText || '语言服务请求失败')
    }

    return (await response.json()) as T
  } catch (error) {
    // if (import.meta.env.DEV) {
    //   console.warn(`Falling back to mock data for ${path}`, error)
    //   return clone(fallback)
    // }
    throw error
  }
}

const practiceFallback: PracticeFeedback = {
  summary: 'Great job describing your plans! Your enthusiasm is easy to feel.',
  followUpQuestion: 'If the weather changes suddenly, how would you adjust your weekend plan?',
  transcript: 'I will going to the new gallery with my friend this weekend.',
  scores: {
    grammar: {
      score: 90,
      explanation: 'One tense slip ("will going"), but the rest of the sentence structure is clear.',
    },
    pronunciation: {
      score: 84,
      explanation: 'Vowel sounds are accurate; final consonants could be more precise.',
    },
    fluency: {
      score: 88,
      explanation: 'Smooth pacing overall, yet the response ends quickly without elaboration.',
    },
  },
  notes: [
    {
      title: 'Pronunciation',
      items: [
        'Sharpen the ending consonant in "friend" to avoid dropping the final /d/.',
        'Keep a steady airflow when saying "gallery" so the second syllable stays light.',
      ],
    },
    {
      title: 'Fluency',
      items: [
        'Add one extra detail, such as what you expect to see at the gallery.',
        'Link sentences with connectors like "also" or "besides" to extend your turn.',
      ],
    },
  ],
  practice: {
    pronunciationDrill: 'Repeat "I am going to the gallery this weekend" slowly three times.',
    speakingPrompt: 'Tell me about a memorable art exhibit and why it impressed you.',
    encouragement: 'Great energy! Keep recording — every take boosts your confidence.',
  },
  pronunciationIssues: [
    '“gallery” 第二个音节要更轻，注意 /ˈɡæl.ər.i/.',
    '保持 “friend” 结尾 /d/ 清晰，避免吞音。',
  ],
  grammarIssues: [
    '将 “will going” 改成 “am going to” 来表达计划。',
    '使用 “a few different dishes” 取代 “a different foods”。',
  ],
  correctedResponse: 'I am going to the new gallery with my friend this weekend, and we plan to try a few different dishes afterward.',
}

const vocabFallback: VocabularyResponse = {
  entry: {
    word: 'resilient',
    ipa: '/rɪˈzɪl.jənt/',
    phoneticSpelling: 'ri-ZIL-yuhnt',
    partOfSpeech: 'adjective',
    definition: '能够在困难或压力后迅速恢复的；有韧性的。',
    example: 'Learning a new language requires a resilient mindset.',
    synonyms: ['flexible', 'adaptable', 'tough'],
  },
  relatedWords: ['resilience', 'recover', 'persevere'],
}

const translationFallback: TranslationResponse = {
  translation: 'Thanks for your help today—what time works best for you tomorrow?',
  explanation: 'Keeps the tone friendly and natural, mirroring casual spoken English.',
  alternatives: [
    'Really appreciate your help! When would be convenient for us to meet tomorrow?',
    'Thanks again for lending a hand. What time suits you tomorrow?',
  ],
  glossary: [
    {
      term: 'appreciate',
      meaning: '表示感谢的动词，比 thank you 更真诚',
      note: '可在正式或半正式场合使用',
    },
    {
      term: 'lend a hand',
      meaning: '帮忙，出手相助',
    },
  ],
}

export const languageApi = {
  practice: (payload: PracticeRequest) =>
    requestOrFallback<PracticeFeedback>(
      '/api/language/practice',
      payload,
      practiceFallback,
    ),
  vocabulary: (payload: VocabularyRequest) =>
    requestOrFallback<VocabularyResponse>(
      '/api/language/vocabulary',
      payload,
      vocabFallback,
    ),
  translation: (payload: TranslationRequest) =>
    requestOrFallback<TranslationResponse>(
      '/api/language/translation',
      payload,
      translationFallback,
    ),
}
