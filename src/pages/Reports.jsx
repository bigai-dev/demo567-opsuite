import { useState, useRef, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Separator } from '@/components/ui/separator'
import { useOpSuiteStore } from '@/store'
import { REPORT_TEMPLATES, DEFAULT_INVENTORY } from '@/data'
import { useToast } from '@/components/ToastProvider'
import { exportReportPdf } from '@/lib/export-pdf'
import { useI18n } from '@/i18n'
import { generateReportSummary } from '@/lib/ai-insights'
import { AiReportSummary } from '@/components/AiInsightCard'

const REPORT_ICONS = {
  sales: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" x2="12" y1="20" y2="10"/><line x1="18" x2="18" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="16"/></svg>,
  commission: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>,
  pnl: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/></svg>,
  inventory: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>,
}

export function Reports() {
  const store = useOpSuiteStore()
  const { reportsGenerated, generateReport, getFinanceSummary, getExpenseByCategory, financeData } = store
  const { addToast } = useToast()
  const { t } = useI18n()

  const [phase, setPhase] = useState('idle') // idle | generating | done
  const [progress, setProgress] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [generated, setGenerated] = useState(false)
  const [viewingReport, setViewingReport] = useState(null)
  const animRef = useRef(null)

  const handleGenerateAll = () => {
    if (phase !== 'idle') return
    setPhase('generating')
    setProgress(0)
    setSeconds(0)

    const startTime = performance.now()
    const duration = 1500

    function animate(now) {
      const elapsed = now - startTime
      const p = Math.min(elapsed / duration, 1)
      setProgress(Math.round(p * 100))
      setSeconds(Math.min(Math.ceil(p * 5), 5))

      if (p < 1) {
        animRef.current = requestAnimationFrame(animate)
      } else {
        setPhase('done')
        generateReport()
        generateReport()
        generateReport()
        generateReport()

        import('canvas-confetti').then(m => {
          m.default({ particleCount: 150, spread: 80, origin: { y: 0.5 }, colors: ['#7C3AED', '#10B981', '#F59E0B', '#F43F5E'] })
          setTimeout(() => m.default({ particleCount: 80, spread: 100, origin: { y: 0.6, x: 0.3 } }), 300)
          setTimeout(() => m.default({ particleCount: 80, spread: 100, origin: { y: 0.6, x: 0.7 } }), 500)
        })

        setTimeout(() => {
          setPhase('idle')
          setGenerated(true)
          addToast(t('reports.toast_done'), 'success')
        }, 1500)
      }
    }
    animRef.current = requestAnimationFrame(animate)
  }

  useEffect(() => () => cancelAnimationFrame(animRef.current), [])

  const { totalIncome, totalExpense, netProfit } = getFinanceSummary()
  const expenseByCategory = getExpenseByCategory()
  const incomeRecords = financeData.filter(f => f.type === 'Income')
  const employees = useOpSuiteStore(s => s.employees)
  // Build commission from employees — sales staff get 5%, others 0%
  const salesDepts = ['Sales']
  const commissionData = employees.map(emp => {
    const isSales = salesDepts.includes(emp.dept)
    const sales = isSales ? Math.round(emp.salary * 12) : Math.round(emp.salary * 4)
    return { name: emp.name, dept: emp.dept, sales, rate: isSales ? 0.05 : 0.02 }
  }).filter(e => e.rate > 0)
  const totalCommission = commissionData.reduce((s, e) => s + e.sales * e.rate, 0)
  const totalSales = commissionData.reduce((s, e) => s + e.sales, 0)
  const lowStockItems = DEFAULT_INVENTORY.filter(i => i.stock <= i.minStock)
  const totalStockValue = DEFAULT_INVENTORY.reduce((s, i) => s + i.stock * i.cost, 0)
  const generatedAt = new Date().toLocaleString('en-MY')

  return (
    <div className="page-enter">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="demo-page-header text-foreground">{t('reports.title')}</h2>
          <p className="text-muted-foreground text-sm mt-0.5">{t('reports.generated_count', { count: reportsGenerated })}</p>
        </div>
        <Button
          onClick={handleGenerateAll}
          disabled={phase !== 'idle'}
          size="lg"
          className="gap-2 shadow-lg"
          style={{ background: 'var(--color-primary)', fontSize: 15, padding: '12px 28px', minHeight: 48 }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>
          {t('reports.generate_all')}
        </Button>
      </div>

      {/* Report Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {REPORT_TEMPLATES.map((report, idx) => (
          <Card
            key={report.id}
            className="card-hover cursor-pointer"
            style={generated ? { animation: `stagger-in 0.4s ease-out ${idx * 100}ms both` } : undefined}
            role="button"
            tabIndex={0}
            aria-label={report.name}
            onClick={() => setViewingReport(report.id)}
            onKeyDown={e => { if (e.key === 'Enter') setViewingReport(report.id) }}
          >
            <CardContent style={{ padding: 24 }}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="text-primary">{REPORT_ICONS[report.icon] || REPORT_ICONS.sales}</div>
                  <div>
                    <h3 className="font-semibold heading-font" style={{ fontSize: 15 }}>{report.name}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">{report.desc}</p>
                  </div>
                </div>
                {generated && (
                  <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/20 shrink-0">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12" /></svg>
                    <span className="ml-1">{t('reports.generated_label')}</span>
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                  {generated ? t('reports.5s_generation') : t('reports.click_generate')}
                </span>
                <span className="flex items-center gap-1">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><polyline points="14 2 14 8 20 8" /></svg>
                  {t('reports.pdf_downloadable')}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Full-screen Progress Overlay */}
      {phase !== 'idle' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(6px)' }}>
          <div className="bg-card rounded-2xl text-center w-[calc(100%-2rem)] sm:w-auto" style={{ padding: '36px 28px', boxShadow: '0 20px 60px rgba(0,0,0,0.2)', minWidth: 0, maxWidth: 500 }}>
            {phase === 'generating' ? (
              <>
                <p className="heading-font text-foreground" style={{ fontSize: 20, fontWeight: 700 }}>{t('reports.generating')}</p>
                <div className="w-full rounded-full overflow-hidden mt-5 mb-4" style={{ height: 8, background: 'var(--color-border)' }}>
                  <div className="h-full rounded-full transition-all" style={{ width: `${progress}%`, background: 'linear-gradient(90deg, var(--color-primary), #10B981)', transitionDuration: '100ms' }} />
                </div>
                <p className="text-muted-foreground tabular-nums" style={{ fontSize: 15 }}>
                  {t('reports.processing', { seconds })}
                </p>
              </>
            ) : (
              <div className="flex flex-col items-center" style={{ animation: 'stagger-in 0.5s ease-out' }}>
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                <p className="heading-font mt-4" style={{ fontSize: 18, fontWeight: 700, color: '#10B981' }}>
                  {t('reports.done')}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Report Detail Modal */}
      <Dialog open={viewingReport !== null} onOpenChange={() => setViewingReport(null)}>
        <DialogContent className="sm:max-w-3xl lg:max-w-4xl max-h-[90vh] sm:max-h-[85vh] overflow-y-auto p-4 sm:p-6" ref={el => { if (el) requestAnimationFrame(() => el.scrollTop = 0) }}>
          {viewingReport === 1 && (
            <>
              <DialogHeader>
                <DialogTitle className="heading-font">{t('reports.daily_sales')}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div className="flex items-center gap-3">
                  <Badge className="bg-primary/10 text-primary">{t('reports.auto_generated')}</Badge>
                  <span className="text-xs text-muted-foreground">Generated: {generatedAt}</span>
                </div>
                <AiReportSummary text={generateReportSummary(1, store, t)} />
                <div className="rounded-lg p-4" style={{ background: 'rgba(16,185,129,0.08)' }}>
                  <p className="text-sm font-semibold" style={{ color: '#047857' }}>{t('reports.total_sales')}</p>
                  <p className="heading-font tabular-nums mt-1" style={{ fontSize: 28, fontWeight: 800, color: '#047857' }}>RM {totalIncome.toLocaleString()}</p>
                  <p className="text-xs mt-1" style={{ color: '#047857' }}>{t('reports.income_transactions', { count: incomeRecords.length })}</p>
                </div>
                <div className="rounded-lg border border-border overflow-x-auto">
                  <Table>
                    <TableHeader><TableRow><TableHead className="whitespace-nowrap">Date</TableHead><TableHead className="whitespace-nowrap">Category</TableHead><TableHead className="text-right whitespace-nowrap">Amount</TableHead><TableHead className="whitespace-nowrap">Description</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {incomeRecords.map(f => (
                        <TableRow key={f.id}><TableCell className="tabular-nums whitespace-nowrap">{f.date}</TableCell><TableCell className="whitespace-nowrap">{f.cat}</TableCell><TableCell className="text-right font-semibold tabular-nums text-emerald-600 whitespace-nowrap">RM {f.amount.toLocaleString()}</TableCell><TableCell className="whitespace-nowrap">{f.desc}</TableCell></TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <Button variant="outline" className="w-full gap-2" onClick={() => {
                  const rows = incomeRecords.map(f => `<tr><td style="padding:8px;border-bottom:1px solid #f1f5f9">${f.date}</td><td style="padding:8px;border-bottom:1px solid #f1f5f9">${f.cat}</td><td style="padding:8px;border-bottom:1px solid #f1f5f9;text-align:right;font-weight:600;color:#059669">RM ${f.amount.toLocaleString()}</td><td style="padding:8px;border-bottom:1px solid #f1f5f9">${f.desc}</td></tr>`).join('')
                  exportReportPdf('Daily Sales Report', `<div style="background:#ecfdf5;border-radius:8px;padding:16px;margin-bottom:16px"><p style="font-size:13px;font-weight:600;color:#047857">Total Sales</p><p style="font-size:24px;font-weight:800;color:#047857;margin:4px 0 0">RM ${totalIncome.toLocaleString()}</p></div><table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr style="border-bottom:2px solid #e2e8f0"><th style="text-align:left;padding:8px;color:#64748b">Date</th><th style="text-align:left;padding:8px;color:#64748b">Category</th><th style="text-align:right;padding:8px;color:#64748b">Amount</th><th style="text-align:left;padding:8px;color:#64748b">Description</th></tr></thead><tbody>${rows}</tbody></table>`)
                  addToast(t('invoices.downloading'), 'info')
                }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                  {t('common.download_pdf')}
                </Button>
              </div>
            </>
          )}
          {viewingReport === 2 && (
            <>
              <DialogHeader><DialogTitle className="heading-font">{t('reports.monthly_commission')}</DialogTitle></DialogHeader>
              <div className="space-y-4 mt-2">
                <div className="flex items-center gap-3">
                  <Badge className="bg-primary/10 text-primary">{t('reports.auto_generated')}</Badge>
                  <span className="text-xs text-muted-foreground">Generated: {generatedAt}</span>
                </div>
                <AiReportSummary text={generateReportSummary(2, store, t)} />
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg p-4" style={{ background: 'rgba(37,99,235,0.08)' }}>
                    <p className="text-sm font-semibold" style={{ color: '#1d4ed8' }}>{t('reports.total_sales')}</p>
                    <p className="heading-font tabular-nums mt-1" style={{ fontSize: 22, fontWeight: 800, color: '#1d4ed8' }}>RM {totalSales.toLocaleString()}</p>
                  </div>
                  <div className="rounded-lg p-4" style={{ background: 'rgba(16,185,129,0.08)' }}>
                    <p className="text-sm font-semibold" style={{ color: '#047857' }}>{t('reports.total_commission')}</p>
                    <p className="heading-font tabular-nums mt-1" style={{ fontSize: 22, fontWeight: 800, color: '#047857' }}>RM {totalCommission.toLocaleString()}</p>
                  </div>
                </div>
                <div className="rounded-lg border border-border overflow-x-auto">
                  <Table>
                    <TableHeader><TableRow><TableHead>#</TableHead><TableHead>{t('common.employee')}</TableHead><TableHead className="text-right">{t('reports.sales')}</TableHead><TableHead className="text-right">{t('reports.rate')}</TableHead><TableHead className="text-right">{t('reports.commission')}</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {commissionData.map((e, i) => (
                        <TableRow key={e.name}>
                          <TableCell className="text-muted-foreground">{i + 1}</TableCell>
                          <TableCell className="font-medium">{e.name}</TableCell>
                          <TableCell className="text-right tabular-nums">RM {e.sales.toLocaleString()}</TableCell>
                          <TableCell className="text-right">{(e.rate * 100)}%</TableCell>
                          <TableCell className="text-right font-semibold tabular-nums text-emerald-600">RM {(e.sales * e.rate).toLocaleString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <Button variant="outline" className="w-full gap-2" onClick={() => {
                  const rows = commissionData.map((e, i) => `<tr><td style="padding:8px;border-bottom:1px solid #f1f5f9">${i+1}</td><td style="padding:8px;border-bottom:1px solid #f1f5f9;font-weight:500">${e.name}</td><td style="padding:8px;border-bottom:1px solid #f1f5f9;text-align:right">RM ${e.sales.toLocaleString()}</td><td style="padding:8px;border-bottom:1px solid #f1f5f9;text-align:right">${(e.rate*100)}%</td><td style="padding:8px;border-bottom:1px solid #f1f5f9;text-align:right;font-weight:600;color:#059669">RM ${(e.sales*e.rate).toLocaleString()}</td></tr>`).join('')
                  exportReportPdf('Monthly Commission Report', `<div style="display:flex;gap:12px;margin-bottom:16px"><div style="flex:1;background:#eff6ff;border-radius:8px;padding:12px"><p style="font-size:12px;font-weight:600;color:#1d4ed8">Total Sales</p><p style="font-size:20px;font-weight:800;color:#1d4ed8">RM ${totalSales.toLocaleString()}</p></div><div style="flex:1;background:#ecfdf5;border-radius:8px;padding:12px"><p style="font-size:12px;font-weight:600;color:#047857">Total Commission</p><p style="font-size:20px;font-weight:800;color:#047857">RM ${totalCommission.toLocaleString()}</p></div></div><table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr style="border-bottom:2px solid #e2e8f0"><th style="text-align:left;padding:8px;color:#64748b">#</th><th style="text-align:left;padding:8px;color:#64748b">Employee</th><th style="text-align:right;padding:8px;color:#64748b">Sales</th><th style="text-align:right;padding:8px;color:#64748b">Rate</th><th style="text-align:right;padding:8px;color:#64748b">Commission</th></tr></thead><tbody>${rows}</tbody></table>`)
                  addToast(t('invoices.downloading'), 'info')
                }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                  {t('common.download_pdf')}
                </Button>
              </div>
            </>
          )}
          {viewingReport === 3 && (
            <>
              <DialogHeader><DialogTitle className="heading-font">{t('reports.monthly_pnl')}</DialogTitle></DialogHeader>
              <div className="space-y-4 mt-2">
                <div className="flex items-center gap-3">
                  <Badge className="bg-primary/10 text-primary">{t('reports.auto_generated')}</Badge>
                  <span className="text-xs text-muted-foreground">Generated: {generatedAt}</span>
                </div>
                <AiReportSummary text={generateReportSummary(3, store, t)} />
                <div className={`rounded-lg p-4 ${netProfit >= 0 ? '' : ''}`} style={{ background: netProfit >= 0 ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)' }}>
                  <p className="text-sm font-semibold" style={{ color: netProfit >= 0 ? '#047857' : '#dc2626' }}>{t('finance.net_profit')}</p>
                  <p className="heading-font tabular-nums mt-1" style={{ fontSize: 28, fontWeight: 800, color: netProfit >= 0 ? '#047857' : '#dc2626' }}>RM {netProfit.toLocaleString()}</p>
                  <p className="text-xs mt-1" style={{ color: netProfit >= 0 ? '#047857' : '#dc2626' }}>Income RM {totalIncome.toLocaleString()} — Expenses RM {totalExpense.toLocaleString()}</p>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between py-2"><span className="font-medium">{t('finance.total_income')}</span><span className="tabular-nums font-semibold text-emerald-600">RM {totalIncome.toLocaleString()}</span></div>
                  <Separator />
                  {expenseByCategory.map(c => (
                    <div key={c.name} className="flex justify-between py-1.5 pl-4"><span className="text-muted-foreground">{c.name}</span><span className="tabular-nums text-red-600">-RM {c.value.toLocaleString()}</span></div>
                  ))}
                  <Separator />
                  <div className="flex justify-between py-2"><span className="font-medium">{t('finance.total_expenses')}</span><span className="tabular-nums font-semibold text-red-600">-RM {totalExpense.toLocaleString()}</span></div>
                </div>
                <Button variant="outline" className="w-full gap-2" onClick={() => {
                  const expRows = expenseByCategory.map(c => `<div style="display:flex;justify-content:space-between;padding:6px 0 6px 16px"><span style="color:#64748b">${c.name}</span><span style="color:#dc2626">-RM ${c.value.toLocaleString()}</span></div>`).join('')
                  exportReportPdf('Monthly P&L Report', `<div style="background:${netProfit >= 0 ? '#ecfdf5' : '#fef2f2'};border-radius:8px;padding:16px;margin-bottom:16px"><p style="font-size:13px;font-weight:600;color:${netProfit >= 0 ? '#047857' : '#dc2626'}">Net Profit</p><p style="font-size:24px;font-weight:800;color:${netProfit >= 0 ? '#047857' : '#dc2626'};margin:4px 0 0">RM ${netProfit.toLocaleString()}</p></div><div style="font-size:13px"><div style="display:flex;justify-content:space-between;padding:8px 0;font-weight:500"><span>Total Income</span><span style="color:#059669;font-weight:600">RM ${totalIncome.toLocaleString()}</span></div><hr style="border:0;border-top:1px solid #e2e8f0">${expRows}<hr style="border:0;border-top:1px solid #e2e8f0"><div style="display:flex;justify-content:space-between;padding:8px 0;font-weight:500"><span>Total Expenses</span><span style="color:#dc2626;font-weight:600">-RM ${totalExpense.toLocaleString()}</span></div></div>`)
                  addToast(t('invoices.downloading'), 'info')
                }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                  {t('common.download_pdf')}
                </Button>
              </div>
            </>
          )}
          {viewingReport === 4 && (
            <>
              <DialogHeader><DialogTitle className="heading-font">{t('reports.inventory_status')}</DialogTitle></DialogHeader>
              <div className="space-y-4 mt-2">
                <div className="flex items-center gap-3">
                  <Badge className="bg-primary/10 text-primary">{t('reports.auto_generated')}</Badge>
                  <span className="text-xs text-muted-foreground">Generated: {generatedAt}</span>
                </div>
                <AiReportSummary text={generateReportSummary(4, store, t, DEFAULT_INVENTORY)} />
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-lg p-3 text-center" style={{ background: 'rgba(37,99,235,0.08)' }}>
                    <p className="text-xs font-semibold text-muted-foreground">{t('reports.total_items')}</p>
                    <p className="heading-font tabular-nums mt-1" style={{ fontSize: 20, fontWeight: 800 }}>{DEFAULT_INVENTORY.length}</p>
                  </div>
                  <div className="rounded-lg p-3 text-center" style={{ background: 'rgba(239,68,68,0.08)' }}>
                    <p className="text-xs font-semibold text-muted-foreground">{t('reports.low_stock')}</p>
                    <p className="heading-font tabular-nums mt-1 text-red-600" style={{ fontSize: 20, fontWeight: 800 }}>{lowStockItems.length}</p>
                  </div>
                  <div className="rounded-lg p-3 text-center" style={{ background: 'rgba(16,185,129,0.08)' }}>
                    <p className="text-xs font-semibold text-muted-foreground">{t('reports.stock_value')}</p>
                    <p className="heading-font tabular-nums mt-1" style={{ fontSize: 16, fontWeight: 800, color: '#047857' }}>RM {totalStockValue.toLocaleString()}</p>
                  </div>
                </div>
                {lowStockItems.length > 0 && (
                  <div className="rounded-lg border border-red-200 dark:border-red-500/20 bg-red-50 dark:bg-red-500/5 p-3">
                    <p className="text-sm font-semibold text-red-700 dark:text-red-400 mb-2">{t('reports.low_stock_alerts')}</p>
                    <div className="space-y-1.5">
                      {lowStockItems.map(item => (
                        <div key={item.id} className="flex items-center justify-between text-sm">
                          <span className="text-red-700 dark:text-red-400">{item.name} <span className="text-xs text-red-500">({item.sku})</span></span>
                          <span className="tabular-nums font-semibold text-red-600">{item.stock} / {item.minStock} {item.unit}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <div className="rounded-lg border border-border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="whitespace-nowrap">Item</TableHead>
                        <TableHead className="whitespace-nowrap">SKU</TableHead>
                        <TableHead className="text-right whitespace-nowrap">Stock</TableHead>
                        <TableHead className="text-right whitespace-nowrap">Min</TableHead>
                        <TableHead className="text-right whitespace-nowrap">Value</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {DEFAULT_INVENTORY.map(item => (
                        <TableRow key={item.id} className={item.stock <= item.minStock ? 'bg-red-50 dark:bg-red-500/5' : ''}>
                          <TableCell className="font-medium whitespace-nowrap">{item.name}</TableCell>
                          <TableCell className="text-muted-foreground text-xs font-mono whitespace-nowrap">{item.sku}</TableCell>
                          <TableCell className={`text-right tabular-nums font-semibold whitespace-nowrap ${item.stock <= item.minStock ? 'text-red-600' : ''}`}>{item.stock} {item.unit}</TableCell>
                          <TableCell className="text-right tabular-nums text-muted-foreground whitespace-nowrap">{item.minStock}</TableCell>
                          <TableCell className="text-right tabular-nums whitespace-nowrap">RM {(item.stock * item.cost).toLocaleString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <Button variant="outline" className="w-full gap-2" onClick={() => {
                  const alertHtml = lowStockItems.length > 0 ? `<div style="background:#fef2f2;border:1px solid #fecaca;border-radius:8px;padding:12px;margin-bottom:16px"><p style="font-size:13px;font-weight:600;color:#dc2626;margin-bottom:8px">Low Stock Alerts</p>${lowStockItems.map(i => `<div style="display:flex;justify-content:space-between;font-size:12px;padding:3px 0"><span style="color:#b91c1c">${i.name} (${i.sku})</span><span style="font-weight:600;color:#dc2626">${i.stock} / ${i.minStock} ${i.unit}</span></div>`).join('')}</div>` : ''
                  const rows = DEFAULT_INVENTORY.map(i => `<tr style="border-bottom:1px solid #f1f5f9;${i.stock <= i.minStock ? 'background:#fef2f2' : ''}"><td style="padding:8px;font-weight:500">${i.name}</td><td style="padding:8px;color:#64748b;font-size:11px">${i.sku}</td><td style="padding:8px;text-align:right;font-weight:600;${i.stock <= i.minStock ? 'color:#dc2626' : ''}">${i.stock} ${i.unit}</td><td style="padding:8px;text-align:right;color:#64748b">${i.minStock}</td><td style="padding:8px;text-align:right">RM ${(i.stock * i.cost).toLocaleString()}</td></tr>`).join('')
                  exportReportPdf('Inventory Status Report', `<div style="display:flex;gap:12px;margin-bottom:16px"><div style="flex:1;background:#eff6ff;border-radius:8px;padding:12px;text-align:center"><p style="font-size:11px;font-weight:600;color:#64748b">Total Items</p><p style="font-size:20px;font-weight:800">${DEFAULT_INVENTORY.length}</p></div><div style="flex:1;background:#fef2f2;border-radius:8px;padding:12px;text-align:center"><p style="font-size:11px;font-weight:600;color:#64748b">Low Stock</p><p style="font-size:20px;font-weight:800;color:#dc2626">${lowStockItems.length}</p></div><div style="flex:1;background:#ecfdf5;border-radius:8px;padding:12px;text-align:center"><p style="font-size:11px;font-weight:600;color:#64748b">Stock Value</p><p style="font-size:16px;font-weight:800;color:#047857">RM ${totalStockValue.toLocaleString()}</p></div></div>${alertHtml}<table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr style="border-bottom:2px solid #e2e8f0"><th style="text-align:left;padding:8px;color:#64748b">Item</th><th style="text-align:left;padding:8px;color:#64748b">SKU</th><th style="text-align:right;padding:8px;color:#64748b">Stock</th><th style="text-align:right;padding:8px;color:#64748b">Min</th><th style="text-align:right;padding:8px;color:#64748b">Value</th></tr></thead><tbody>${rows}</tbody></table>`)
                  addToast(t('invoices.downloading'), 'info')
                }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                  {t('common.download_pdf')}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
