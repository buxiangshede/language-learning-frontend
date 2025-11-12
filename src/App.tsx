import { BrowserRouter, Navigate, NavLink, Route, Routes } from 'react-router-dom'
import { SpeakingPage } from './pages/SpeakingPage'
import { VocabularyPage } from './pages/VocabularyPage'
import { TranslationPage } from './pages/TranslationPage'

const NAV_LINKS = [
  { label: '口语练习 Speaking', to: '/speaking' },
  { label: '情境翻译 Translation', to: '/translation' },
  { label: '单词查询 Vocabulary', to: '/vocabulary' },
]

function App() {
  return (
    <BrowserRouter>
      <div className="gradient-ring min-h-screen bg-slate-950 pb-24">
        <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-10">
          <header className="rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900/80 via-slate-900 to-slate-950 p-8 text-white shadow-soft-glow">
            <p className="text-sm uppercase tracking-[0.3em] text-brand-300">English Studio</p>
            <h1 className="mt-2 text-4xl font-semibold leading-tight">英语学习工作台</h1>
            <p className="mt-2 max-w-3xl text-slate-300">
              功能聚焦 English (US)：口语练习、单词查询与短文阅读分离成三个页面，更适合专注完成学习任务。
            </p>
          </header>

          <nav className="flex flex-wrap gap-3 rounded-3xl border border-white/10 bg-slate-950/70 p-2 text-sm text-slate-200">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `flex-1 rounded-2xl px-4 py-2 text-center font-semibold transition ${
                    isActive ? 'bg-white text-slate-900' : 'hover:bg-white/10'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <Routes>
            <Route index element={<Navigate to="/speaking" replace />} />
            <Route path="/speaking" element={<SpeakingPage />} />
            <Route path="/translation" element={<TranslationPage />} />
            <Route path="/vocabulary" element={<VocabularyPage />} />
            <Route path="*" element={<Navigate to="/speaking" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App
