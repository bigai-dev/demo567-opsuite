import { useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { useOpSuiteStore } from '@/store'
import { useToast } from '@/components/ToastProvider'
import { useI18n } from '@/i18n'

export function Settings() {
  const store = useOpSuiteStore()
  const { addToast } = useToast()
  const { t } = useI18n()
  const fileRef = useRef(null)

  const handleExport = () => {
    const data = {
      _opsuite_backup: true, _version: 1, _exportedAt: new Date().toISOString(),
      companyProfile: store.companyProfile, employees: store.employees, customers: store.customers,
      attendance: store.attendance, leaveRequests: store.leaveRequests, financeData: store.financeData,
      invoices: store.invoices, reportsGenerated: store.reportsGenerated,
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `opsuite-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
    addToast(t('settings.backup_toast'), 'success')
  }

  const handleImport = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result)
        if (!data._opsuite_backup) { addToast(t('settings.invalid_file'), 'error'); return }
        if (data.companyProfile) store.updateCompanyProfile(data.companyProfile)
        if (data.leaveRequests) useOpSuiteStore.setState({ leaveRequests: data.leaveRequests })
        if (data.financeData) useOpSuiteStore.setState({ financeData: data.financeData })
        if (data.invoices) useOpSuiteStore.setState({ invoices: data.invoices })
        if (data.employees) useOpSuiteStore.setState({ employees: data.employees })
        if (data.customers) useOpSuiteStore.setState({ customers: data.customers })
        if (data.attendance) useOpSuiteStore.setState({ attendance: data.attendance })
        if (data.reportsGenerated) useOpSuiteStore.setState({ reportsGenerated: data.reportsGenerated })
        addToast(t('settings.restore_toast'), 'success')
        import('canvas-confetti').then(m => m.default({ particleCount: 60, spread: 60, origin: { y: 0.7 } }))
      } catch { addToast(t('settings.read_error'), 'error') }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300 max-w-2xl">
      <div><h2 className="demo-page-header text-foreground">{t('settings.title')}</h2><p className="text-muted-foreground text-sm mt-0.5">{t('settings.subtitle')}</p></div>

      <Card>
        <CardHeader><CardTitle className="text-sm font-semibold heading-font">{t('settings.backup')}</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">{t('settings.backup_desc')}</p>
          <Button className="gap-2" onClick={handleExport}>
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
            {t('settings.download_backup')}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-sm font-semibold heading-font">{t('settings.restore')}</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">{t('settings.restore_desc')}</p>
          <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={handleImport} />
          <Button variant="outline" className="gap-2" onClick={() => fileRef.current?.click()}>
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
            {t('settings.upload_backup')}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-sm font-semibold heading-font">{t('settings.about')}</CardTitle></CardHeader>
        <CardContent>
          <div className="text-sm space-y-2">
            <div className="flex justify-between"><span className="text-muted-foreground">{t('settings.version')}</span><span>1.0.0</span></div>
            <Separator />
            <div className="flex justify-between"><span className="text-muted-foreground">{t('settings.storage')}</span><span>{t('settings.storage_local')}</span></div>
            <Separator />
            <div className="flex justify-between"><span className="text-muted-foreground">{t('settings.records')}</span><span className="tabular-nums">{store.financeData.length} finance · {store.invoices.length} invoices · {store.customers.length} customers</span></div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
