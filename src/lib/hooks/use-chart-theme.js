import { useMemo } from 'react'

const THEMES = {
  opsuite: {
    light: {
      primary: '#7C3AED',
      accent: '#10B981',
      danger: '#F43F5E',
      amber: '#F59E0B',
      colors: ['#7C3AED', '#10B981', '#F59E0B', '#A78BFA', '#34D399'],
      bg: '#FFFFFF',
      text: '#0F172A',
      muted: '#64748B',
      grid: '#E2E8F0',
      cursor: 'rgba(15, 23, 42, 0.05)',
    },
    dark: {
      primary: '#A78BFA',
      accent: '#34D399',
      danger: '#FB7185',
      amber: '#FBBF24',
      colors: ['#A78BFA', '#34D399', '#FBBF24', '#C4B5FD', '#6EE7B7'],
      bg: '#1E293B',
      text: '#F1F5F9',
      muted: '#94A3B8',
      grid: '#334155',
      cursor: 'rgba(255, 255, 255, 0.06)',
    },
  },
}

export function useChartTheme(demo, isDark) {
  return useMemo(() => {
    const theme = THEMES[demo] || THEMES.opsuite
    const p = isDark ? theme.dark : theme.light
    return {
      ...p,
      // Gap colour between pie slices (matches the chart's background)
      surface: p.bg,
      // Spread onto every <Tooltip>: readable label + values in both modes, soft hover band
      tooltip: {
        contentStyle: { background: p.bg, border: `1px solid ${p.grid}`, borderRadius: 10, fontSize: 13 },
        labelStyle: { color: p.text, fontWeight: 600 },
        itemStyle: { color: p.text },
        cursor: { fill: p.cursor },
      },
    }
  }, [demo, isDark])
}
