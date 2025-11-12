import { useMemo, useState } from 'react'
import { SectionCard } from '../components/SectionCard'
import { SegmentedControl } from '../components/SegmentedControl'
import { languageApi } from '../lib/api'
import {
  DEFAULT_NATIVE_LANGUAGE,
  PROFICIENCY_LEVELS,
  SPEAKING_FOCUS,
  TARGET_LANGUAGE,
  TARGET_LANGUAGE_LABEL,
} from '../constants/languages'
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis'
import { useAudioRecorder } from '../hooks/useAudioRecorder'
import type {
  PracticeFeedback,
  PracticeScoreKey,
  ProficiencyLevel,
  SpeakingFocus,
} from '../types/language'

type EvaluationEntry = {
  id: string
  recordedAt: Date
  durationMs?: number
  input:
    | { type: 'audio'; label: string }
    | {
        type: 'text'
        label: string
        content: string
      }
  status: 'pending' | 'success' | 'error'
  feedback?: PracticeFeedback
  error?: string
}

const SCORE_META: Record<PracticeScoreKey, { label: string; accent: string }> = {
  grammar: { label: 'Grammar', accent: 'text-sky-300' },
  pronunciation: { label: 'Pronunciation', accent: 'text-emerald-300' },
  fluency: { label: 'Fluency', accent: 'text-violet-300' },
}

const formatTimestamp = (date: Date) =>
  date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })

const blobToBase64 = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        const payload = reader.result.split(',').pop()
        if (!payload) {
          reject(new Error('未能编码语音数据'))
          return
        }
        resolve(payload)
        return
      }
      reject(new Error('无法读取语音数据'))
    }
    reader.onerror = () => reject(reader.error ?? new Error('语音读取失败'))
    reader.readAsDataURL(blob)
  })

function EvaluationCard({ feedback }: { feedback: PracticeFeedback }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-6 text-white shadow-xl shadow-black/20">
      <p className="text-lg font-semibold">{feedback.summary}</p>
      {feedback.transcript && (
        <p className="mt-2 text-sm text-slate-400">
          Detected transcript: <span className="text-slate-200">{feedback.transcript}</span>
        </p>
      )}

      <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold text-white">Evaluation Results</p>
          <span className="text-xs uppercase tracking-wider text-slate-400">Scores (0-100)</span>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {(Object.keys(SCORE_META) as PracticeScoreKey[]).map((key) => {
            const detail = feedback.scores[key]
            const meta = SCORE_META[key]
            return (
              <div
                key={key}
                className="rounded-2xl bg-black/20 px-4 py-3 text-center backdrop-blur-sm"
              >
                <p className={`text-3xl font-bold ${meta.accent}`}>{detail.score}</p>
                <p className="text-xs uppercase tracking-wide text-slate-300">{meta.label}</p>
              </div>
            )
          })}
        </div>
        <div className="mt-4 space-y-1 text-sm text-slate-300">
          {(Object.keys(SCORE_META) as PracticeScoreKey[]).map((key) => (
            <p key={key}>
              <span className="font-semibold text-white">{SCORE_META[key].label}:</span>{' '}
              {feedback.scores[key].explanation}
            </p>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-50">
          <p className="text-xs uppercase tracking-wider text-emerald-200">Pronunciation Issues</p>
          <ul className="mt-2 list-disc space-y-1 pl-4">
            {feedback.pronunciationIssues.length > 0 ? (
              feedback.pronunciationIssues.map((item, index) => <li key={`pron-${index}`}>{item}</li>)
            ) : (
              <li>未发现明显的发音问题。</li>
            )}
          </ul>
        </div>
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-50">
          <p className="text-xs uppercase tracking-wider text-amber-200">Grammar Issues</p>
          <ul className="mt-2 list-disc space-y-1 pl-4">
            {feedback.grammarIssues.length > 0 ? (
              feedback.grammarIssues.map((item, index) => <li key={`grammar-${index}`}>{item}</li>)
            ) : (
              <li>暂未发现明显语法错误。</li>
            )}
          </ul>
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-100">
        <p className="text-xs uppercase tracking-wider text-slate-400">Corrected Response</p>
        <p className="mt-2 whitespace-pre-line text-white">{feedback.correctedResponse}</p>
        <p className="mt-3 text-xs text-slate-400">Follow up: {feedback.followUpQuestion}</p>
      </div>

      {feedback.notes.length > 0 && (
        <div className="mt-5 space-y-3">
          <p className="text-sm font-semibold text-white">Detailed Notes</p>
          <div className="grid gap-3 md:grid-cols-2">
            {feedback.notes.map((note) => (
              <div key={note.title} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-sm font-semibold text-white">{note.title}</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-300">
                  {note.items.map((item, index) => (
                    <li key={`${note.title}-${index}`}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* <div className="mt-5 space-y-3">
        <p className="text-sm font-semibold text-white">Practice Exercises</p>
        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-2xl bg-amber-400/15 p-4 text-amber-50">
            <p className="text-sm font-semibold">Pronunciation Drill</p>
            <p className="mt-2 text-sm text-amber-100">{feedback.practice.pronunciationDrill}</p>
          </div>
          <div className="rounded-2xl bg-sky-400/15 p-4 text-sky-50">
            <p className="text-sm font-semibold">Speaking Prompt</p>
            <p className="mt-2 text-sm text-sky-100">{feedback.practice.speakingPrompt}</p>
            <p className="mt-3 text-xs text-sky-200">
              Follow-up: {feedback.followUpQuestion}
            </p>
          </div>
          <div className="rounded-2xl bg-lime-400/15 p-4 text-lime-50">
            <p className="text-sm font-semibold">Keep Going!</p>
            <p className="mt-2 text-sm text-lime-100">{feedback.practice.encouragement}</p>
          </div>
        </div>
      </div> */}
    </div>
  )
}

export function SpeakingPage() {
  const [proficiency, setProficiency] = useState<ProficiencyLevel>('intermediate')
  const [speakingFocus, setSpeakingFocus] = useState<SpeakingFocus>('fluency')
  const [contextInput, setContextInput] = useState('')
  const [entries, setEntries] = useState<EvaluationEntry[]>([])
  const [isEvaluating, setIsEvaluating] = useState(false)

  const { speak, isSupported: canSpeak } = useSpeechSynthesis(TARGET_LANGUAGE)
  const { isSupported: canRecord, isRecording, error: recorderError, startRecording, stopRecording } =
    useAudioRecorder()

  const headerStats = useMemo(
    () => ({
      label: TARGET_LANGUAGE_LABEL,
      proficiencyLabel: PROFICIENCY_LEVELS.find((item) => item.value === proficiency)?.label ?? '',
    }),
    [proficiency],
  )

  const appendEntry = (entry: EvaluationEntry) =>
    setEntries((prev) => [entry, ...prev].slice(0, 6))

  const updateEntry = (id: string, patch: Partial<EvaluationEntry>) =>
    setEntries((prev) => prev.map((entry) => (entry.id === id ? { ...entry, ...patch } : entry)))

  const submitEvaluation = async (
    input:
      | { kind: 'audio'; blob: Blob; durationMs?: number }
      | { kind: 'text'; text: string },
  ) => {
    if (isEvaluating) return

    const id = crypto.randomUUID()
    const recordedAt = new Date()
    const entry: EvaluationEntry = {
      id,
      recordedAt,
      durationMs: input.kind === 'audio' ? input.durationMs : undefined,
      input:
        input.kind === 'audio'
          ? { type: 'audio', label: 'Speech recorded' }
          : { type: 'text', label: 'Text submitted', content: input.text },
      status: 'pending',
    }

    appendEntry(entry)
    setIsEvaluating(true)

    try {
      const audioBase64 = input.kind === 'audio' ? await blobToBase64(input.blob) : undefined
      const promptText =
        input.kind === 'text'
          ? input.text
          : contextInput.trim()
      const payload = await languageApi.practice({
        language: TARGET_LANGUAGE,
        nativeLanguage: DEFAULT_NATIVE_LANGUAGE,
        proficiency,
        focus: speakingFocus,
        prompt: promptText || undefined,
        audioBase64,
      })
      updateEntry(id, { status: 'success', feedback: payload })
      if (input.kind === 'text' || promptText) {
        setContextInput('')
      }
      if (canSpeak) {
        speak(payload.summary)
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : '口语反馈生成失败，请稍后再试。'
      updateEntry(id, { status: 'error', error: message })
    } finally {
      setIsEvaluating(false)
    }
  }

  const handleRecordingToggle = async () => {
    if (!canRecord || isEvaluating) {
      return
    }
    if (isRecording) {
      const result = await stopRecording()
      if (result?.blob) {
        await submitEvaluation({ kind: 'audio', blob: result.blob, durationMs: result.durationMs })
      }
      return
    }
    await startRecording()
  }

  const handleSendText = async () => {
    if (!contextInput.trim()) return
    await submitEvaluation({ kind: 'text', text: contextInput.trim() })
  }

  return (
    <div className="space-y-6">
      <SectionCard
        title="Speaking setup"
        description="English (US) 语音评测。每次录音都会生成语法、发音和流畅度评分。"
        accent={
          <div className="text-right text-sm text-slate-400">
            <p>Target</p>
            <p className="text-lg font-semibold text-white">{headerStats.label}</p>
            <p>Level · {headerStats.proficiencyLabel}</p>
          </div>
        }
      >
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <p className="text-sm text-slate-400">熟练度 · Proficiency</p>
            <SegmentedControl options={PROFICIENCY_LEVELS} value={proficiency} onChange={setProficiency} />
          </div>
          <div className="space-y-2">
            <p className="text-sm text-slate-400">练习重点 · Focus</p>
            <SegmentedControl options={SPEAKING_FOCUS} value={speakingFocus} onChange={setSpeakingFocus} />
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="语音对话 · Voice evaluation"
        description="录制一段语音或输入文本，AI 会打分、给出纠正建议并引导下一步沟通。"
        accent={
          canRecord ? (
            <span className="rounded-full border border-white/10 bg-white/5 px-4 py-1 text-xs text-slate-200">
              🎤 Recorder ready
            </span>
          ) : (
            <span className="text-xs text-slate-400">浏览器不支持录音，暂可使用文本输入</span>
          )
        }
      >
        <div className="flex flex-col gap-6 lg:flex-row">
          <div className="w-full rounded-3xl border border-white/10 bg-slate-950/60 p-4 lg:max-w-sm">
            <p className="text-sm font-semibold text-white">录音控件</p>
            <p className="mt-1 text-xs text-slate-400">
              按下开始录音，结束后自动发送到服务端。
            </p>
            <button
              type="button"
              onClick={() => void handleRecordingToggle()}
              disabled={!canRecord || isEvaluating}
              className={`mt-4 w-full rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                isRecording
                  ? 'bg-red-500/20 text-red-100 hover:bg-red-500/30'
                  : 'bg-brand-500/20 text-brand-50 hover:bg-brand-500/30 disabled:opacity-50'
              }`}
            >
              {isRecording ? '停止并生成反馈' : '开始录音'}
            </button>
            <div className="mt-3 rounded-2xl bg-black/30 p-3 text-xs text-slate-300">
              <p>Status: {isRecording ? 'Recording...' : isEvaluating ? 'Evaluating...' : 'Idle'}</p>
              <p>
                Focus: <span className="text-white">{speakingFocus}</span>
              </p>
            </div>

            <div className="mt-5 space-y-2">
              <p className="text-sm font-semibold text-white">补充文字（可选）</p>
              <textarea
                value={contextInput}
                onChange={(event) => setContextInput(event.target.value)}
                rows={4}
                placeholder="写下想说的提纲，或在无法录音时直接输入英文…"
                className="w-full rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-400"
              />
              <button
                type="button"
                onClick={() => void handleSendText()}
                disabled={!contextInput.trim() || isEvaluating}
                className="w-full rounded-2xl border border-white/20 px-4 py-2 text-sm text-white transition hover:bg-white/10 disabled:opacity-40"
              >
                发送文本练习
              </button>
            </div>

            {recorderError && (
              <p className="mt-3 text-xs text-red-300">
                {recorderError}
              </p>
            )}
          </div>

          <div className="flex-1 space-y-4">
            {entries.length === 0 ? (
              <div className="flex h-full min-h-[320px] flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 bg-slate-950/40 text-center text-slate-400">
                <p className="text-lg font-semibold text-white">还没有记录</p>
                <p className="mt-2 text-sm">录一段语音或输入文本，立即获得语法 / 发音 / 流畅度评分。</p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {entries.map((entry) => (
                  <div key={entry.id} className="flex flex-col gap-3">
                    <div
                      className={`self-end rounded-3xl px-4 py-3 text-sm text-white ${
                        entry.input.type === 'audio'
                          ? 'bg-brand-500/90 shadow-lg shadow-brand-500/30'
                          : 'bg-white/15 text-slate-100'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4">
                        <p className="text-xs uppercase tracking-wide text-white/80">
                          {entry.input.label}
                        </p>
                        <span className="text-[11px] text-white/70">
                          {formatTimestamp(entry.recordedAt)}
                        </span>
                      </div>
                      {entry.input.type === 'text' ? (
                        <p className="mt-1 text-sm text-white/90">{entry.input.content}</p>
                      ) : (
                        <p className="mt-1 text-xs text-white/80">
                          {entry.durationMs ? `${Math.max(1, Math.round(entry.durationMs / 1000))}s` : ''}
                        </p>
                      )}
                    </div>

                    {entry.status === 'pending' && (
                      <div className="rounded-3xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
                        正在分析语法、发音与流畅度...
                      </div>
                    )}
                    {entry.status === 'error' && (
                      <div className="rounded-3xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-100">
                        {entry.error}
                      </div>
                    )}
                    {entry.status === 'success' && entry.feedback && (
                      <EvaluationCard feedback={entry.feedback} />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </SectionCard>
    </div>
  )
}
