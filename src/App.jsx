import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import { OpSuiteLayout } from './pages'
import { OnboardingWizard } from './components/OnboardingWizard'

const ONBOARDING_KEY = 'opsuite_onboarding_done'

export default function App() {
  const [showOnboarding, setShowOnboarding] = useState(
    () => !localStorage.getItem(ONBOARDING_KEY)
  )

  const handleOnboardingComplete = () => {
    localStorage.setItem(ONBOARDING_KEY, '1')
    setShowOnboarding(false)
  }

  return (
    <>
      {showOnboarding && <OnboardingWizard onComplete={handleOnboardingComplete} />}
      <Routes>
        <Route path="/*" element={<OpSuiteLayout />} />
      </Routes>
    </>
  )
}
