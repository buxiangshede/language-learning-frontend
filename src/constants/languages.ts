import type { ProficiencyLevel, SpeakingFocus } from '../types/language'

export const TARGET_LANGUAGE = 'en-US'
export const TARGET_LANGUAGE_LABEL = 'English (US)'
export const DEFAULT_NATIVE_LANGUAGE = 'zh-CN'

export const PROFICIENCY_LEVELS: { value: ProficiencyLevel; label: string }[] = [
  { value: 'beginner', label: '入门 Beginner' },
  { value: 'intermediate', label: '进阶 Intermediate' },
  { value: 'advanced', label: '高级 Advanced' },
]

export const SPEAKING_FOCUS: { value: SpeakingFocus; label: string }[] = [
  { value: 'fluency', label: 'Fluency 流利' },
  { value: 'accuracy', label: 'Accuracy 准确' },
  { value: 'confidence', label: 'Confidence 自信' },
]
