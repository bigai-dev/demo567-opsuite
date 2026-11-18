'use client'

import { useState, useSyncExternalStore } from 'react'
import { TooltipProvider } from '@/components/ui/tooltip'
import { ToastProvider } from '@/components/ToastProvider'
import { I18nProvider } from '@/i18n'
import { OnboardingWizard } from '@/components/OnboardingWizard'
import { OpSuiteLayout } from '@/screens'

const ONBOARDING_KEY = 'opsuite_onboarding_done'
const noSubscribe = () => () => {}

// All data, language, dark mode and onboarding progress are saved in the browser,
// so the app only draws itself once it is running there.
export function AppShell({ children }) {
  const inBrowser = useSyncExternalStore(noSubscribe, () => true, () => false)
  if (!inBrowser) return null

  return (
    <I18nProvider>
      <TooltipProvider>
        <ToastProvider>
          <Onboarding />
          <OpSuiteLayout>{children}</OpSuiteLayout>
        </ToastProvider>
      </TooltipProvider>
    </I18nProvider>
  )
}

// First-visit setup wizard (shown until completed, or again after "Reset data")
function Onboarding() {
  const [showOnboarding, setShowOnboarding] = useState(
    () => !localStorage.getItem(ONBOARDING_KEY)
  )

  const handleOnboardingComplete = () => {
    localStorage.setItem(ONBOARDING_KEY, '1')
    setShowOnboarding(false)
  }

  return showOnboarding ? <OnboardingWizard onComplete={handleOnboardingComplete} /> : null
}
