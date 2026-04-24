import { useState } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { useOpSuiteStore } from '@/store'
import { useToast } from '@/components/ToastProvider'
import { exportReportPdf } from '@/lib/export-pdf'
import { useI18n } from '@/i18n'

function calculatePayroll(salary) {
  const epfEmployee = Math.round(salary * 0.11)
  const epfEmployer = Math.round(salary * 0.13)
  const socsoEmployee = Math.round(salary * 0.005)
  const socsoEmployer = Math.round(salary * 0.0175)
  const eisEmployee = Math.round(salary * 0.002)
  const eisEmployer = Math.round(salary * 0.002)
  const annualTaxable = (salary - epfEmployee) * 12
  let pcb = 0
  if (annualTaxable > 35000) pcb = Math.round((annualTaxable - 35000) * 0.08 / 12)
  if (annualTaxable > 50000) pcb = Math.round((annualTaxable - 50000) * 0.13 / 12 + 1200 / 12)
  const totalDeductions = epfEmployee + socsoEmployee + eisEmployee + pcb
  const netPay = salary - totalDeductions
  const employerCost = salary + epfEmployer + socsoEmployer + eisEmployer
  return { gross: salary, epfEmployee, epfEmployer, socsoEmployee, socsoEmployer, eisEmployee, eisEmployer, pcb, totalDeductions, netPay, employerCost }
}

export function Payroll() {
  const { employees, leaveRequests } = useOpSuiteStore()
  const { addToast } = useToast()
  const { t } = useI18n()
  const [viewEmployee, setViewEmployee] = useState(null)

  const payrollData = employees.map(emp => {
    const calc = calculatePayroll(emp.salary)
    const approvedLeave = leaveRequests.filter(l => l.name === emp.name && l.status === 'approved')
    const leaveDays = approvedLeave.reduce((s, l) => s + l.days, 0)
    return { ...emp, ...calc, leaveDays }
  })

  const totalGross = payrollData.reduce((s, p) => s + p.gross, 0)
  const totalNet = payrollData.reduce((s, p) => s + p.netPay, 0)
  const totalEmployerCost = payrollData.reduce((s, p) => s + p.employerCost, 0)
  const totalDeductions = payrollData.reduce((s, p) => s + p.totalDeductions, 0)

  const handleExportPdf = () => {
    const rows = payrollData.map(p => `<tr style="border-bottom:1px solid #f1f5f9"><td style="padding:8px;font-weight:500">${p.name}</td><td style="padding:8px">${p.dept}</td><td style="padding:8px;text-align:right">RM ${p.gross.toLocaleString()}</td><td style="padding:8px;text-align:right;color:#dc2626">RM ${p.totalDeductions.toLocaleString()}</td><td style="padding:8px;text-align:right;font-weight:600;color:#059669">RM ${p.netPay.toLocaleString()}</td></tr>`).join('')
    exportReportPdf(t('payroll.title'), `<div style="display:flex;gap:12px;margin-bottom:16px"><div style="flex:1;background:#eff6ff;border-radius:8px;padding:12px"><p style="font-size:11px;font-weight:600;color:#64748b">${t('payroll.total_gross')}</p><p style="font-size:18px;font-weight:800;color:#1d4ed8">RM ${totalGross.toLocaleString()}</p></div><div style="flex:1;background:#fef2f2;border-radius:8px;padding:12px"><p style="font-size:11px;font-weight:600;color:#64748b">${t('payroll.deductions')}</p><p style="font-size:18px;font-weight:800;color:#dc2626">RM ${totalDeductions.toLocaleString()}</p></div><div style="flex:1;background:#ecfdf5;border-radius:8px;padding:12px"><p style="font-size:11px;font-weight:600;color:#64748b">${t('payroll.net_pay')}</p><p style="font-size:18px;font-weight:800;color:#047857">RM ${totalNet.toLocaleString()}</p></div></div><table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr style="border-bottom:2px solid #e2e8f0"><th style="text-align:left;padding:8px;color:#64748b">${t('common.employee')}</th><th style="text-align:left;padding:8px;color:#64748b">${t('common.department')}</th><th style="text-align:right;padding:8px;color:#64748b">${t('payroll.gross_salary')}</th><th style="text-align:right;padding:8px;color:#64748b">${t('payroll.deductions')}</th><th style="text-align:right;padding:8px;color:#64748b">${t('payroll.net_pay')}</th></tr></thead><tbody>${rows}</tbody></table>`)
    addToast(t('invoices.downloading'), 'info')
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="demo-page-header text-foreground">{t('payroll.title')}</h2>
          <p className="text-muted-foreground text-sm mt-0.5">{t('payroll.subtitle')}</p>
        </div>
        <Button variant="outline" className="gap-2" onClick={handleExportPdf}>
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
          {t('common.export_pdf')}
        </Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card><CardContent className="p-4 text-center"><p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">{t('payroll.total_gross')}</p><p className="text-lg font-bold tabular-nums mt-1">RM {totalGross.toLocaleString()}</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">{t('payroll.deductions')}</p><p className="text-lg font-bold text-red-600 dark:text-red-400 tabular-nums mt-1">RM {totalDeductions.toLocaleString()}</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">{t('payroll.net_pay')}</p><p className="text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums mt-1">RM {totalNet.toLocaleString()}</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">{t('payroll.employer_cost')}</p><p className="text-lg font-bold text-primary tabular-nums mt-1">RM {totalEmployerCost.toLocaleString()}</p></CardContent></Card>
      </div>

      <div className="rounded-lg border border-border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="whitespace-nowrap">{t('common.employee')}</TableHead>
              <TableHead className="whitespace-nowrap">{t('common.department')}</TableHead>
              <TableHead className="text-right whitespace-nowrap">{t('payroll.gross_salary')}</TableHead>
              <TableHead className="text-right whitespace-nowrap">EPF (11%)</TableHead>
              <TableHead className="text-right whitespace-nowrap">SOCSO</TableHead>
              <TableHead className="text-right whitespace-nowrap">EIS</TableHead>
              <TableHead className="text-right whitespace-nowrap">PCB</TableHead>
              <TableHead className="text-right whitespace-nowrap">{t('payroll.net_pay')}</TableHead>
              <TableHead className="text-right whitespace-nowrap">{t('common.actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payrollData.map(p => (
              <TableRow key={p.id}>
                <TableCell className="font-medium whitespace-nowrap">{p.name}</TableCell>
                <TableCell className="text-muted-foreground whitespace-nowrap">{p.dept}</TableCell>
                <TableCell className="text-right tabular-nums whitespace-nowrap">RM {p.gross.toLocaleString()}</TableCell>
                <TableCell className="text-right tabular-nums text-red-600 whitespace-nowrap">-{p.epfEmployee}</TableCell>
                <TableCell className="text-right tabular-nums text-red-600 whitespace-nowrap">-{p.socsoEmployee}</TableCell>
                <TableCell className="text-right tabular-nums text-red-600 whitespace-nowrap">-{p.eisEmployee}</TableCell>
                <TableCell className="text-right tabular-nums text-red-600 whitespace-nowrap">-{p.pcb}</TableCell>
                <TableCell className="text-right tabular-nums font-semibold text-emerald-600 whitespace-nowrap">RM {p.netPay.toLocaleString()}</TableCell>
                <TableCell className="text-right"><Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setViewEmployee(p)}>{t('payroll.details')}</Button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Card>
        <CardContent className="p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">{t('payroll.statutory_rates')}</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="rounded-lg bg-muted/50 p-2.5"><p className="font-semibold">EPF (KWSP)</p><p className="text-muted-foreground mt-0.5">Employee: 11%</p><p className="text-muted-foreground">Employer: 13%</p></div>
            <div className="rounded-lg bg-muted/50 p-2.5"><p className="font-semibold">SOCSO (PERKESO)</p><p className="text-muted-foreground mt-0.5">Employee: 0.5%</p><p className="text-muted-foreground">Employer: 1.75%</p></div>
            <div className="rounded-lg bg-muted/50 p-2.5"><p className="font-semibold">EIS (SIP)</p><p className="text-muted-foreground mt-0.5">Employee: 0.2%</p><p className="text-muted-foreground">Employer: 0.2%</p></div>
            <div className="rounded-lg bg-muted/50 p-2.5"><p className="font-semibold">PCB (MTD)</p><p className="text-muted-foreground mt-0.5">Monthly tax deduction</p><p className="text-muted-foreground">Based on annual income</p></div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={viewEmployee !== null} onOpenChange={() => setViewEmployee(null)}>
        <DialogContent className="max-w-md">
          {viewEmployee && (
            <>
              <DialogHeader><DialogTitle className="heading-font">{t('payroll.payslip')} — {viewEmployee.name}</DialogTitle></DialogHeader>
              <div className="space-y-3 mt-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">{t('common.department')}</span><span>{viewEmployee.dept} · {viewEmployee.role}</span></div>
                <Separator />
                <div className="flex justify-between font-medium"><span>{t('payroll.gross_salary')}</span><span className="tabular-nums">RM {viewEmployee.gross.toLocaleString()}</span></div>
                <Separator />
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{t('payroll.employee_deductions')}</p>
                <div className="space-y-1.5 pl-2">
                  <div className="flex justify-between"><span className="text-muted-foreground">EPF (KWSP) 11%</span><span className="tabular-nums text-red-600">-RM {viewEmployee.epfEmployee}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">SOCSO (PERKESO)</span><span className="tabular-nums text-red-600">-RM {viewEmployee.socsoEmployee}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">EIS (SIP) 0.2%</span><span className="tabular-nums text-red-600">-RM {viewEmployee.eisEmployee}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">PCB (MTD)</span><span className="tabular-nums text-red-600">-RM {viewEmployee.pcb}</span></div>
                </div>
                <Separator />
                <div className="flex justify-between font-bold text-base"><span className="heading-font">{t('payroll.net_pay')}</span><span className="tabular-nums heading-font text-emerald-600">RM {viewEmployee.netPay.toLocaleString()}</span></div>
                <Separator />
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{t('payroll.employer_contributions')}</p>
                <div className="space-y-1.5 pl-2">
                  <div className="flex justify-between"><span className="text-muted-foreground">EPF (KWSP) 13%</span><span className="tabular-nums">RM {viewEmployee.epfEmployer}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">SOCSO (PERKESO)</span><span className="tabular-nums">RM {viewEmployee.socsoEmployer}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">EIS (SIP) 0.2%</span><span className="tabular-nums">RM {viewEmployee.eisEmployer}</span></div>
                </div>
                <Separator />
                <div className="flex justify-between font-semibold"><span>{t('payroll.employer_cost')}</span><span className="tabular-nums text-primary">RM {viewEmployee.employerCost.toLocaleString()}</span></div>
                {viewEmployee.leaveDays > 0 && (<><Separator /><div className="flex justify-between"><span className="text-muted-foreground">{t('payroll.approved_leave')}</span><Badge variant="outline">{viewEmployee.leaveDays} {t('payroll.days')}</Badge></div></>)}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
