import { useSyncExternalStore, useCallback } from 'react'

const listeners = new Set()

function getIsDark() {
  return document.documentElement.classList.contains('dark')
}

function subscribe(cb) {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

function setDark(dark) {
  const root = document.documentElement
  if (dark) {
    root.classList.add('dark')
  } else {
    root.classList.remove('dark')
  }
  localStorage.setItem('darkMode', dark ? '1' : '0')
  listeners.forEach(cb => cb())
}

// Initialize on load — default to light mode
const saved = localStorage.getItem('darkMode')
if (saved === '1') {
  document.documentElement.classList.add('dark')
} else {
  document.documentElement.classList.remove('dark')
}

export function useDarkMode() {
  const isDark = useSyncExternalStore(subscribe, getIsDark)
  const toggle = useCallback(() => setDark(!getIsDark()), [])
  return { isDark, toggle }
}
