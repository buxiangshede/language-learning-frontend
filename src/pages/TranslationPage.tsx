import { useState } from 'react'
import { SectionCard } from '../components/SectionCard'
import { languageApi } from '../lib/api'
import type { TranslationResponse } from '../types/language'

type ConversationMessage =
  | { id: string; role: 'user'; text: string }
  | { id: string; role: 'assistant'; payload: TranslationResponse }

export function TranslationPage() {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<ConversationMessage[]>([
    {
      id: crypto.randomUUID(),
      role: 'assistant',
      payload: {
        translation: 'Hey there! Need help polishing any Chinese sentences into natural English?',
        explanation: 'Friendly opener to invite the learner to try the translator.',
        alternatives: [
          'Ready for more translations? Just send your line.',
        ],
        glossary: [],
      },
    },
  ])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async () => {
    const trimmed = input.trim()
    if (!trimmed || isLoading) return

    const userMessage: ConversationMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      text: trimmed,
    }
    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsLoading(true)
    setError(null)

    try {
      const response = await languageApi.translation({ text: trimmed })
      const assistantMessage: ConversationMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        payload: response,
      }
      setMessages((prev) => [...prev, assistantMessage])
    } catch (err) {
      const message = err instanceof Error ? err.message : '翻译服务暂时不可用'
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <SectionCard
        title="情境翻译 · Conversation"
        description="以对话形式记录每一次翻译请求。"
      >
        <div className="flex flex-col gap-4">
          <div className="h-[420px] overflow-y-auto rounded-3xl border border-white/10 bg-slate-950/70 p-4">
            <div className="flex flex-col gap-3">
              {messages.map((message) =>
                message.role === 'user' ? (
                  <div
                    key={message.id}
                    className="self-end max-w-[80%] rounded-2xl bg-brand-500/80 px-4 py-3 text-sm text-white shadow-lg shadow-brand-500/30"
                  >
                    <p className="text-xs uppercase tracking-wide text-white/80">You</p>
                    <p className="mt-1 whitespace-pre-line">{message.text}</p>
                  </div>
                ) : (
                  <div
                    key={message.id}
                    className="max-w-[85%] rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white"
                  >
                    <p className="text-xs uppercase tracking-wide text-slate-300">Translator</p>
                    <p className="mt-2 text-lg font-semibold text-white">{message.payload.translation}</p>
                    <p className="mt-1 text-slate-200">{message.payload.explanation}</p>
                    {message.payload.alternatives.length > 0 && (
                      <div className="mt-3">
                        <p className="text-xs uppercase text-slate-400">Alternative phrasings</p>
                        <ul className="mt-1 list-disc space-y-1 pl-5 text-slate-200">
                          {message.payload.alternatives.map((alt) => (
                            <li key={alt}>{alt}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {message.payload.glossary.length > 0 && (
                      <div className="mt-3 space-y-2">
                        <p className="text-xs uppercase text-slate-400">Glossary</p>
                        {message.payload.glossary.map((item) => (
                          <div
                            key={`${message.id}-${item.term}`}
                            className="rounded-2xl border border-white/10 bg-slate-950/40 p-3 text-sm"
                          >
                            <p className="font-semibold text-white">{item.term}</p>
                            <p className="text-slate-200">{item.meaning}</p>
                            {item.note && <p className="text-xs text-slate-400">{item.note}</p>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ),
              )}
            </div>
          </div>

          <div className="space-y-3">
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              rows={3}
              placeholder="输入中文句子，例如“谢谢你今天帮忙，我们明天几点见面？”"
              className="w-full rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-400"
            />
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => void handleSubmit()}
                disabled={!input.trim() || isLoading}
                className="flex-1 rounded-2xl bg-gradient-to-r from-brand-500 to-indigo-500 px-4 py-3 text-center font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
              >
                {isLoading ? '翻译中...' : '发送并翻译'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setInput('')
                  setMessages([
                    messages[0],
                  ])
                  setError(null)
                }}
                className="rounded-2xl border border-white/20 px-4 py-3 text-sm text-white hover:bg-white/10"
              >
                清空对话
              </button>
            </div>
            {error && <p className="text-sm text-red-300">{error}</p>}
          </div>
        </div>
      </SectionCard>
    </div>
  )
}
