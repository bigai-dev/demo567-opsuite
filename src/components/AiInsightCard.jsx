import { useState, useEffect } from 'react'
import { useI18n } from '@/i18n'

const TYPE_COLORS = {
  success: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', text: 'text-emerald-700 dark:text-emerald-400', dot: 'bg-emerald-500' },
  warning: { bg: 'bg-amber-500/10', border: 'border-amber-500/20', text: 'text-amber-700 dark:text-amber-400', dot: 'bg-amber-500' },
  danger: { bg: 'bg-red-500/10', border: 'border-red-500/20', text: 'text-red-700 dark:text-red-400', dot: 'bg-red-500' },
  info: { bg: 'bg-blue-500/10', border: 'border-blue-500/20', text: 'text-blue-700 dark:text-blue-400', dot: 'bg-blue-500' },
}

function SparkleIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>
    </svg>
  )
}

function TypingText({ text, delay = 0 }) {
  const [displayed, setDisplayed] = useState('')
  const [started, setStarted] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setStarted(true), delay)
    return () => clearTimeout(timer)
  }, [delay])

  useEffect(() => {
    if (!started) return
    let i = 0
    const interval = setInterval(() => {
      i++
      setDisplayed(text.slice(0, i))
      if (i >= text.length) clearInterval(interval)
    }, 15)
    return () => clearInterval(interval)
  }, [started, text])

  if (!started) return <span className="text-muted-foreground text-xs animate-pulse">...</span>

  return (
    <span>
      {displayed}
      {displayed.length < text.length && <span className="animate-pulse">|</span>}
    </span>
  )
}

export function AiInsightCard({ insight, index, t }) {
  const colors = TYPE_COLORS[insight.type] || TYPE_COLORS.info
  const text = t(insight.key, insight.params)

  return (
    <div
      className={`flex items-start gap-2.5 rounded-lg border p-3 ${colors.bg} ${colors.border} animate-in fade-in slide-in-from-bottom-2 duration-300`}
      style={{ animationDelay: `${index * 150}ms`, animationFillMode: 'both' }}
    >
      <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${colors.dot}`} />
      <p className={`text-sm leading-relaxed ${colors.text}`}>
        <TypingText text={text} delay={800 + index * 400} />
      </p>
    </div>
  )
}

export function AiInsightsPanel({ insights }) {
  const { t } = useI18n()
  const [isAnalyzing, setIsAnalyzing] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setIsAnalyzing(false), 700)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 text-primary">
          <SparkleIcon />
          <span className="text-sm font-semibold heading-font">{t('ai.title')}</span>
        </div>
        {isAnalyzing && (
          <span className="text-xs text-muted-foreground animate-pulse">{t('ai.analyzing')}</span>
        )}
      </div>
      {!isAnalyzing && insights.slice(0, 5).map((insight, i) => (
        <AiInsightCard key={insight.key} insight={insight} index={i} t={t} />
      ))}
    </div>
  )
}

export function AiReportSummary({ text }) {
  const { t } = useI18n()

  return (
    <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
      <div className="flex items-center gap-1.5 text-primary mb-2">
        <SparkleIcon />
        <span className="text-xs font-semibold uppercase tracking-wide">{t('ai.summary_title')}</span>
      </div>
      <p className="text-sm leading-relaxed text-foreground">
        <TypingText text={text} delay={300} />
      </p>
    </div>
  )
}
