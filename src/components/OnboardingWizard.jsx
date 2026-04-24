import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/i18n'

const STEP_KEYS = [
  { title: 'onboarding.step1_title', subtitle: 'onboarding.step1_subtitle', desc: 'onboarding.step1_desc',
    icon: <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg> },
  { title: 'onboarding.step2_title', subtitle: 'onboarding.step2_subtitle', desc: 'onboarding.step2_desc',
    icon: <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></svg> },
  { title: 'onboarding.step3_title', subtitle: 'onboarding.step3_subtitle', desc: 'onboarding.step3_desc',
    icon: <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg> },
  { title: 'onboarding.step4_title', subtitle: 'onboarding.step4_subtitle', desc: 'onboarding.step4_desc',
    icon: <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/></svg> },
  { title: 'onboarding.step5_title', subtitle: 'onboarding.step5_subtitle', desc: 'onboarding.step5_desc',
    icon: <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg> },
]

export function OnboardingWizard({ onComplete }) {
  const [step, setStep] = useState(0)
  const { t } = useI18n()
  const current = STEP_KEYS[step]
  const isLast = step === STEP_KEYS.length - 1

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(15,23,42,0.8)', backdropFilter: 'blur(8px)' }}>
      <div className="bg-card rounded-2xl w-full max-w-md mx-4 overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-300">
        <div className="h-1 bg-muted">
          <div className="h-full bg-primary transition-all duration-300" style={{ width: `${((step + 1) / STEP_KEYS.length) * 100}%` }} />
        </div>
        <div className="p-8 text-center">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center">
              {current.icon}
            </div>
          </div>
          <h2 className="heading-font text-xl font-bold text-foreground">{t(current.title)}</h2>
          <p className="text-primary font-semibold text-sm mt-1">{t(current.subtitle)}</p>
          <p className="text-muted-foreground text-sm mt-3 leading-relaxed">{t(current.desc)}</p>
          <div className="flex justify-center gap-1.5 mt-6">
            {STEP_KEYS.map((_, i) => (
              <div key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i === step ? 'w-6 bg-primary' : i < step ? 'w-1.5 bg-primary/40' : 'w-1.5 bg-muted-foreground/20'}`} />
            ))}
          </div>
          <div className="flex gap-3 mt-8">
            <Button variant="ghost" className="flex-1" onClick={onComplete}>{t('common.skip')}</Button>
            {step > 0 && <Button variant="outline" className="flex-1" onClick={() => setStep(s => s - 1)}>{t('common.back')}</Button>}
            <Button className="flex-1" onClick={() => isLast ? onComplete() : setStep(s => s + 1)}>
              {isLast ? t('onboarding.lets_go') : t('common.next')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
