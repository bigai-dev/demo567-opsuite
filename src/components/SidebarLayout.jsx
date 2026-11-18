import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { TopBar } from './TopBar'
import { useI18n } from '@/i18n'

function ResetButton({ onResetData }) {
  const [open, setOpen] = useState(false)
  const { t } = useI18n()
  if (!onResetData) return null

  const handleConfirm = () => {
    setOpen(false)
    onResetData()
    localStorage.removeItem('opsuite_onboarding_done')
    window.location.reload()
  }

  return (
    <div className="px-3 py-3 border-t border-white/10 space-y-2">
      <AlertDialog open={open} onOpenChange={setOpen}>
        <button
          className="flex items-center gap-2 px-3 py-2 w-full rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition-colors"
          onClick={() => setOpen(true)}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>
          {t('sidebar.reset_data')}
        </button>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('sidebar.reset_title')}</AlertDialogTitle>
            <AlertDialogDescription>{t('sidebar.reset_desc')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">{t('sidebar.confirm_reset')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

// Same rule as the old router links: "/" only matches itself, other items also match their sub-pages
function isActivePath(pathname, item) {
  return item.end ? pathname === item.path : pathname === item.path || pathname.startsWith(`${item.path}/`)
}

function SidebarNav({ navItems, title, icon, onResetData }) {
  const pathname = usePathname()
  return (
    <div className="flex flex-col h-full text-white w-[220px]" style={{ background: 'var(--demo-sidebar-bg, #0F172A)' }}>
      <div style={{ padding: '24px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <h1 className="sidebar-logo flex items-center gap-2.5">
          {icon && <span className="flex items-center justify-center text-sm" style={{ width: 36, height: 36, background: 'var(--color-primary)', borderRadius: 10 }}>{icon}</span>}
          {title}
        </h1>
      </div>

      <nav className="flex-1 py-3 px-3 overflow-y-auto" style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {navItems.map((item) => {
          const isActive = isActivePath(pathname, item)
          return (
            <Link
              key={item.path}
              href={item.path}
              aria-current={isActive ? 'page' : undefined}
              className={`nav-item-precise flex items-center text-sm ${
                isActive
                  ? 'text-white font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
              style={{
                gap: 12,
                background: isActive ? 'var(--demo-sidebar-active, var(--color-primary))' : undefined,
              }}
            >
              <span className="flex items-center justify-center shrink-0" style={{ width: 24, height: 24 }}>{item.icon}</span>
              <span className="flex-1 truncate">{item.label}</span>
              {item.badge > 0 && (
                <span className="flex items-center justify-center text-white font-bold" style={{ background: '#EF4444', borderRadius: 20, minWidth: 18, height: 18, fontSize: 10, padding: '0 5px' }}>
                  {item.badge}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      <ResetButton onResetData={onResetData} />
    </div>
  )
}

const MOBILE_PATHS = ['/', '/attendance', '/finance', '/invoices', '/reports']

function BottomNav({ navItems }) {
  const pathname = usePathname()
  const items = navItems.filter(item => MOBILE_PATHS.includes(item.path))
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-card border-t border-border flex items-stretch safe-area-bottom">
      {items.map((item) => {
        const isActive = isActivePath(pathname, item)
        return (
          <Link
            key={item.path}
            href={item.path}
            aria-current={isActive ? 'page' : undefined}
            className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-2 min-h-[56px] text-xs transition-colors ${
              isActive
                ? 'text-primary font-semibold'
                : 'text-muted-foreground'
            }`}
          >
            <span className="flex items-center justify-center relative" style={{ width: 24, height: 24 }}>
              {item.icon}
              {item.badge > 0 && (
                <span className="absolute -top-1 -right-2 flex items-center justify-center text-white font-bold" style={{ background: '#EF4444', borderRadius: 20, minWidth: 16, height: 16, fontSize: 9, padding: '0 4px' }}>
                  {item.badge}
                </span>
              )}
            </span>
            <span className="truncate max-w-[64px]">{item.label}</span>
            {isActive && <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-primary" />}
          </Link>
        )
      })}
    </nav>
  )
}

export function SidebarLayout({ navItems, title, icon, theme, notifications, onResetData, children }) {
  return (
    <div data-theme={theme} className="flex h-screen overflow-hidden">
      {/* Desktop sidebar */}
      <aside className="hidden md:block shrink-0">
        <SidebarNav navItems={navItems} title={title} icon={icon} onResetData={onResetData} />
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopBar notifications={notifications} />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">
          {children}
        </main>
      </div>

      {/* Mobile bottom navigation */}
      <BottomNav navItems={navItems} />
    </div>
  )
}
