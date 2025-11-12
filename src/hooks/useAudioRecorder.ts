import { useCallback, useEffect, useRef, useState } from 'react'

export interface RecordingResult {
  blob: Blob
  durationMs: number
}

export function useAudioRecorder() {
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const resultPromiseRef = useRef<Promise<RecordingResult | null> | null>(null)
  const resolveRef = useRef<((value: RecordingResult | null) => void) | null>(null)
  const startTimeRef = useRef<number>(0)

  const [isSupported, setIsSupported] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined') {
      setIsSupported(false)
      return
    }
    const supported =
      typeof window.MediaRecorder !== 'undefined' &&
      typeof navigator !== 'undefined' &&
      Boolean(navigator.mediaDevices?.getUserMedia)
    setIsSupported(supported)
  }, [])

  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop()
      }
      resolveRef.current?.(null)
    }
  }, [])

  const startRecording = useCallback(async () => {
    if (!isSupported || typeof navigator === 'undefined') {
      setError('当前浏览器不支持麦克风录音')
      return false
    }
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError('当前浏览器不支持麦克风录音')
        return false
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      chunksRef.current = []
      startTimeRef.current = Date.now()

      recorder.ondataavailable = (event) => {
        if (event.data?.size > 0) {
          chunksRef.current.push(event.data)
        }
      }

      recorder.onerror = (event: unknown) => {
        const message =
          typeof event === 'object' && event && 'error' in event && event.error
            ? (event as { error: { message?: string } }).error?.message
            : '录音失败，请稍后重试'
        setError(message ?? '录音失败，请稍后重试')
        setIsRecording(false)
        resolveRef.current?.(null)
        resolveRef.current = null
      }

      recorder.onstop = () => {
        const duration = Date.now() - startTimeRef.current
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        })
        stream.getTracks().forEach((track) => track.stop())
        mediaRecorderRef.current = null
        setIsRecording(false)
        const payload = { blob, durationMs: duration }
        resolveRef.current?.(payload)
        resolveRef.current = null
      }

      resultPromiseRef.current = new Promise<RecordingResult | null>((resolve) => {
        resolveRef.current = resolve
      })

      mediaRecorderRef.current = recorder
      setError(null)
      setIsRecording(true)
      recorder.start()
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : '无法访问麦克风')
      setIsRecording(false)
      return false
    }
  }, [isSupported])

  const stopRecording = useCallback(async () => {
    if (!mediaRecorderRef.current || !resultPromiseRef.current) {
      return null
    }
    const pending = resultPromiseRef.current
    resultPromiseRef.current = null
    mediaRecorderRef.current.stop()
    return pending
  }, [])

  return {
    isSupported,
    isRecording,
    error,
    startRecording,
    stopRecording,
    resetError: () => setError(null),
  }
}
