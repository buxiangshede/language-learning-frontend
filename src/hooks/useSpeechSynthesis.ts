import { useCallback, useMemo } from 'react'

export function useSpeechSynthesis(language: string) {
  const isSupported = useMemo(
    () => typeof window !== 'undefined' && 'speechSynthesis' in window,
    [],
  )

  const speak = useCallback(
    (text: string) => {
      if (!isSupported || !text?.trim()) {
        return false
      }

      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = language
      window.speechSynthesis.cancel()
      window.speechSynthesis.speak(utterance)
      return true
    },
    [isSupported, language],
  )

  return { speak, isSupported }
}
