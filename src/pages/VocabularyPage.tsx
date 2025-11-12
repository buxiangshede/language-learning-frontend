import { useState } from 'react'
import { SectionCard } from '../components/SectionCard'
import { languageApi } from '../lib/api'
import { TARGET_LANGUAGE } from '../constants/languages'
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis'
import type { VocabularyResponse } from '../types/language'

export function VocabularyPage() {
  const [wordQuery, setWordQuery] = useState('resilience')
  const [result, setResult] = useState<VocabularyResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { speak, isSupported: canSpeak } = useSpeechSynthesis(TARGET_LANGUAGE)

  const handleLookup = async () => {
    if (!wordQuery.trim()) return
    setLoading(true)
    setError(null)
    try {
      const data = await languageApi.vocabulary({
        language: TARGET_LANGUAGE,
        word: wordQuery.trim(),
      })
      setResult(data)
    } catch (err) {
      const message = err instanceof Error ? err.message : '单词查询失败，请稍后再试'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <SectionCard
        title="Vocabulary Lab"
        description="所有查询均固定返回英语释义，额外包含双语注释以便快速吸收。"
      >
        <div className="space-y-4">
          <input
            value={wordQuery}
            onChange={(event) => setWordQuery(event.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-400"
            placeholder="输入需要查询的英文单词或短语"
          />
          <button
            type="button"
            onClick={handleLookup}
            disabled={loading}
            className="w-full rounded-2xl border border-brand-500/70 bg-transparent px-4 py-3 font-semibold text-brand-100 transition hover:bg-brand-500/10 disabled:opacity-50"
          >
            {loading ? '查询中...' : '查询单词 & 发音'}
          </button>
          {error && <p className="text-sm text-red-300">{error}</p>}
          {result && (
            <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-950/60 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-semibold">{result.entry.word}</p>
                  <p className="text-sm text-slate-400">
                    {result.entry.partOfSpeech} {result.entry.ipa}
                  </p>
                </div>
                {canSpeak && (
                  <button
                    type="button"
                    onClick={() => speak(`${result.entry.word}. ${result.entry.example}`)}
                    className="rounded-full border border-white/20 px-4 py-2 text-xs text-white hover:bg-white/10"
                  >
                    ▶️ Play
                  </button>
                )}
              </div>
              <p className="text-slate-200">{result.entry.definition}</p>
              <p className="text-sm text-slate-400">示例：{result.entry.example}</p>
              {result.entry.synonyms?.length ? (
                <div>
                  <p className="text-xs uppercase text-slate-500">Synonyms</p>
                  <div className="mt-1 flex flex-wrap gap-2 text-sm text-brand-100">
                    {result.entry.synonyms.map((word) => (
                      <span key={word} className="rounded-full border border-brand-400/30 px-3 py-1">
                        {word}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
              <div>
                <p className="text-xs uppercase text-slate-500">Related</p>
                <div className="mt-1 flex flex-wrap gap-2 text-xs uppercase tracking-wide text-slate-400">
                  {result.relatedWords.map((word) => (
                    <span key={word} className="rounded-full border border-white/10 px-3 py-1">
                      {word}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </SectionCard>
    </div>
  )
}
