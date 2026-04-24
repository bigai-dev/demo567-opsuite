import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useOpSuiteStore } from '@/store'
import { useToast } from '@/components/ToastProvider'
import { useI18n } from '@/i18n'

export function CompanyProfile() {
  const { companyProfile, updateCompanyProfile } = useOpSuiteStore()
  const { addToast } = useToast()
  const { t } = useI18n()
  const [form, setForm] = useState({ ...companyProfile })
  const [saved, setSaved] = useState(true)

  const handleChange = (field, value) => { setForm(prev => ({ ...prev, [field]: value })); setSaved(false) }

  const handleSave = () => {
    updateCompanyProfile(form)
    setSaved(true)
    addToast(t('company.saved_toast'), 'success')
    import('canvas-confetti').then(m => m.default({ particleCount: 30, spread: 40, origin: { y: 0.8 }, colors: ['#10B981', '#34D399'] }))
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300 max-w-2xl">
      <div><h2 className="demo-page-header text-foreground">{t('company.title')}</h2><p className="text-muted-foreground text-sm mt-0.5">{t('company.subtitle')}</p></div>

      <Card>
        <CardHeader><CardTitle className="text-sm font-semibold heading-font">{t('company.business_info')}</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5"><Label>{t('company.company_name')}</Label><Input value={form.name} onChange={e => handleChange('name', e.target.value)} placeholder="e.g. Syarikat ABC Sdn Bhd" /></div>
            <div className="space-y-1.5"><Label>{t('company.ssm_no')}</Label><Input value={form.regNo} onChange={e => handleChange('regNo', e.target.value)} placeholder="e.g. 202401012345 (1234567-A)" /></div>
          </div>
          <div className="space-y-1.5"><Label>{t('company.business_address')}</Label><Input value={form.address} onChange={e => handleChange('address', e.target.value)} placeholder="e.g. No 12, Jalan Industri, 40000 Shah Alam, Selangor" /></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5"><Label>{t('company.phone')}</Label><Input value={form.phone} onChange={e => handleChange('phone', e.target.value)} placeholder="e.g. 03-7123 4567" /></div>
            <div className="space-y-1.5"><Label>{t('company.email')}</Label><Input type="email" value={form.email} onChange={e => handleChange('email', e.target.value)} placeholder="e.g. admin@company.com.my" /></div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-sm font-semibold heading-font">{t('company.bank_details')}</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <p className="text-xs text-muted-foreground -mt-2">{t('company.bank_subtitle')}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5"><Label>{t('company.bank_name')}</Label><Input value={form.bankName} onChange={e => handleChange('bankName', e.target.value)} placeholder="e.g. Maybank / CIMB / Public Bank" /></div>
            <div className="space-y-1.5"><Label>{t('company.account_no')}</Label><Input value={form.bankAccount} onChange={e => handleChange('bankAccount', e.target.value)} placeholder="e.g. 5123 4567 8901" /></div>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center gap-3">
        <Button onClick={handleSave} disabled={saved} className="gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"/><path d="M7 3v4a1 1 0 0 0 1 1h7"/></svg>
          {saved ? t('common.saved') : t('common.save')}
        </Button>
        {!saved && <span className="text-xs text-amber-600">{t('common.unsaved_changes')}</span>}
      </div>
    </div>
  )
}
