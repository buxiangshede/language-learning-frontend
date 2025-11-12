import { useCallback, useMemo, useRef, useState } from 'react'

type RecognitionConstructor = new () => RecognitionInstance

type RecognitionInstance = {
  lang: string
  continuous: boolean
  interimResults: boolean
  start: () => void
  stop: () => void
  abort: () => void
  onresult: ((event: RecognitionResultEvent) => void) | null
  onerror: ((event: RecognitionErrorEvent) => void) | null
  onend: (() => void) | null
}

type RecognitionResultEvent = {
  results: ArrayLike<{
    isFinal: boolean
    0: {
      transcript: string
    }
  }>
}

type RecognitionErrorEvent = {
  error: string
  message?: string
}

const getRecognitionConstructor = (): RecognitionConstructor | null => {
  if (typeof window === 'undefined') {
    return null
  }
  return (
    (window as unknown as { SpeechRecognition?: RecognitionConstructor }).SpeechRecognition ??
    (window as unknown as { webkitSpeechRecognition?: RecognitionConstructor })
      .webkitSpeechRecognition ??
    null
  )
}

export function useSpeechRecognition(language: string) {
  const Recognition = useMemo(getRecognitionConstructor, [])
  const recognitionRef = useRef<RecognitionInstance | null>(null)
  const [isRecording, setIsRecording] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [isFinal, setIsFinal] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isSupported = Boolean(Recognition)

  const resetTranscript = useCallback(() => {
    setTranscript('')
    setError(null)
    setIsFinal(false)
  }, [])

  const stopListening = useCallback(() => {
    if (!recognitionRef.current) return
    recognitionRef.current.stop()
  }, [])

  const startListening = useCallback(() => {
    if (!Recognition) return false

    if (recognitionRef.current) {
      recognitionRef.current.abort()
      recognitionRef.current = null
    }

    const recognition = new Recognition()
    recognition.lang = language
    recognition.continuous = false
    recognition.interimResults = true

    recognition.onresult = (event) => {
      const lastResult = event.results[event.results.length - 1]
      if (!lastResult) return
      setTranscript(lastResult[0]?.transcript?.trim() ?? '')
      setIsFinal(Boolean(lastResult.isFinal))
    }

    recognition.onerror = (event) => {
      setError(event.message ?? event.error)
      setIsRecording(false)
    }

    recognition.onend = () => {
      setIsRecording(false)
    }

    recognitionRef.current = recognition
    setTranscript('')
    setIsFinal(false)
    setError(null)
    setIsRecording(true)
    recognition.start()
    return true
  }, [Recognition, language])

  return {
    transcript,
    error,
    isRecording,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
    isFinal,
  }
}
