import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useDarkMode } from '@/lib/hooks/use-dark-mode'
import { useI18n, LANGUAGES } from '@/i18n'

function BellIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>
  )
}

function SunIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2" /><path d="M12 20v2" /><path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" /><path d="M2 12h2" /><path d="M20 12h2" /><path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" /></svg>
  )
}

function MoonIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" /></svg>
  )
}

function GlobeIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>
  )
}

export function TopBar({ notifications = [], logo }) {
  const { isDark, toggle } = useDarkMode()
  const { t, lang, changeLang } = useI18n()
  const [showNotifications, setShowNotifications] = useState(false)
  const [showLangMenu, setShowLangMenu] = useState(false)
  const notifRef = useRef(null)
  const langRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifications(false)
      if (langRef.current && !langRef.current.contains(e.target)) setShowLangMenu(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const currentLang = LANGUAGES.find(l => l.code === lang)

  return (
    <div className="flex items-center gap-1 px-6 py-2.5 border-b border-border bg-card">
      {logo && <div className="flex-1">{logo}</div>}
      {!logo && <div className="flex-1" />}

      {/* Language Switcher */}
      <div className="relative" ref={langRef}>
        <Button
          variant="ghost"
          size="sm"
          className="h-9 px-2.5 gap-1.5 text-xs font-semibold"
          onClick={() => setShowLangMenu(!showLangMenu)}
        >
          <GlobeIcon />
          <span>{currentLang?.flag}</span>
        </Button>

        {showLangMenu && (
          <div className="absolute right-0 top-full mt-2 w-44 bg-card border border-border rounded-lg shadow-lg z-50 overflow-hidden">
            {LANGUAGES.map(l => (
              <button
                key={l.code}
                className={`w-full text-left px-3 py-2.5 text-sm flex items-center gap-2.5 hover:bg-muted/50 transition-colors ${l.code === lang ? 'bg-primary/5 text-primary font-semibold' : ''}`}
                onClick={() => { changeLang(l.code); setShowLangMenu(false) }}
              >
                <span className="w-6 text-center font-bold text-xs">{l.flag}</span>
                <span>{l.label}</span>
                {l.code === lang && (
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="ml-auto"><polyline points="20 6 9 17 4 12"/></svg>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Notification Bell */}
      <div className="relative" ref={notifRef}>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 relative"
          aria-label={`${t('topbar.notifications')}${notifications.length > 0 ? ` (${notifications.length})` : ''}`}
          onClick={() => setShowNotifications(!showNotifications)}
        >
          <BellIcon />
          {notifications.length > 0 && (
            <Badge className="absolute -top-1 -right-1 h-4 min-w-4 px-1 text-[11px] bg-destructive text-destructive-foreground">
              {notifications.length}
            </Badge>
          )}
        </Button>

        {showNotifications && notifications.length > 0 && (
          <div className="absolute right-0 top-full mt-2 w-72 bg-card border border-border rounded-lg shadow-lg z-50 overflow-hidden">
            <div className="p-3 border-b border-border font-semibold text-sm heading-font">
              {t('topbar.notifications')} ({notifications.length})
            </div>
            <div className="max-h-64 overflow-y-auto">
              {notifications.map((n, i) => (
                <div key={i} className="px-3 py-2.5 text-sm border-b border-border last:border-0 hover:bg-muted/50">
                  {n.text || n}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Dark Mode Toggle */}
      <Button variant="ghost" size="icon" className="h-9 w-9" onClick={toggle} aria-label={isDark ? t('topbar.light_mode') : t('topbar.dark_mode')}>
        {isDark ? <SunIcon /> : <MoonIcon />}
      </Button>
    </div>
  )
}
