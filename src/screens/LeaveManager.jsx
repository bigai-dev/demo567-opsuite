import { useState } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { useOpSuiteStore } from '@/store'
import { useToast } from '@/components/ToastProvider'
import { useI18n } from '@/i18n'
import { getLeaveRecommendation } from '@/lib/ai-leave'

function SparkleIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>
    </svg>
  )
}

const VERDICT_STYLE = {
  approve: { badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/20', dot: 'bg-emerald-500' },
  review: { badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/20', dot: 'bg-amber-500' },
  caution: { badge: 'bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/20', dot: 'bg-red-500' },
}

function AiRecommendationCell({ leave, allLeaves, t }) {
  const [expanded, setExpanded] = useState(false)
  const rec = getLeaveRecommendation(leave, allLeaves, t)
  if (!rec) return null

  const style = VERDICT_STYLE[rec.verdict]
  const verdictLabel = t(`ai.leave_${rec.verdict}`)

  return (
    <div className="space-y-1.5">
      <button
        className="flex items-center gap-1.5 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <span className="text-primary"><SparkleIcon /></span>
        <Badge className={`${style.badge} text-xs`}>{verdictLabel}</Badge>
        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`text-muted-foreground transition-transform ${expanded ? 'rotate-180' : ''}`}><path d="m6 9 6 6 6-6"/></svg>
      </button>
      {expanded && (
        <div className="space-y-1 animate-in fade-in slide-in-from-top-1 duration-200">
          {rec.reasons.map((reason, i) => (
            <div key={i} className="flex items-start gap-1.5 text-xs text-muted-foreground">
              <span className={`w-1 h-1 rounded-full mt-1.5 shrink-0 ${style.dot}`} />
              <span>{reason}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function LeaveManager() {
  const { leaveRequests, approveLeave, rejectLeave } = useOpSuiteStore()
  const { addToast, showChain } = useToast()
  const { t } = useI18n()
  const [conflictDialog, setConflictDialog] = useState(null)

  const STATUS_BADGE = {
    pending: <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/20">{t('common.pending')}</Badge>,
    approved: <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/20">{t('common.approved')}</Badge>,
    rejected: <Badge variant="destructive">{t('common.rejected')}</Badge>,
  }

  const handleApprove = (leave) => {
    if (leave.conflict) { setConflictDialog(leave); return }
    doApprove(leave)
  }

  const doApprove = (leave) => {
    approveLeave(leave.id)
    setConflictDialog(null)
    showChain([
      { text: t('leave.approved_toast', { name: leave.name, type: leave.type }), type: 'success' },
      { text: t('leave.dashboard_updated'), type: 'info' },
      { text: t('leave.payroll_calculated'), type: 'info' },
    ])
    import('canvas-confetti').then(m => m.default({ particleCount: 50, spread: 40, origin: { y: 0.8 }, colors: ['#10B981', '#34D399'] }))
  }

  const handleReject = (leave) => {
    rejectLeave(leave.id, 'Staff quota full')
    addToast(t('leave.rejected_toast', { name: leave.name, type: leave.type }), 'error')
  }

  const approvedLeaves = leaveRequests.filter(l => l.status === 'approved')
  const payrollSummary = approvedLeaves.reduce((acc, l) => {
    if (!acc[l.name]) acc[l.name] = { name: l.name, dept: l.dept, days: 0, types: [] }
    acc[l.name].days += l.days
    if (!acc[l.name].types.includes(l.type)) acc[l.name].types.push(l.type)
    return acc
  }, {})

  return (
    <div className="animate-in fade-in duration-300">
      <Tabs defaultValue="requests">
        <TabsList className="mb-4">
          <TabsTrigger value="requests">{t('leave.approval')}</TabsTrigger>
          <TabsTrigger value="payroll">{t('leave.payroll_summary')}</TabsTrigger>
        </TabsList>

        <TabsContent value="requests">
          <div className="rounded-lg border border-border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="whitespace-nowrap">{t('common.employee')}</TableHead>
                  <TableHead className="whitespace-nowrap">{t('common.department')}</TableHead>
                  <TableHead className="whitespace-nowrap">{t('common.type')}</TableHead>
                  <TableHead className="whitespace-nowrap">{t('common.date')}</TableHead>
                  <TableHead className="text-center whitespace-nowrap">{t('leave.days')}</TableHead>
                  <TableHead className="text-center whitespace-nowrap">{t('leave.balance')}</TableHead>
                  <TableHead className="whitespace-nowrap">{t('common.status')}</TableHead>
                  <TableHead className="whitespace-nowrap">
                    <span className="flex items-center gap-1">
                      <span className="text-primary"><SparkleIcon /></span>
                      {t('ai.leave_rec')}
                    </span>
                  </TableHead>
                  <TableHead className="text-right whitespace-nowrap">{t('common.actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leaveRequests.map(leave => (
                  <TableRow key={leave.id} className={leave.conflict && leave.status === 'pending' ? 'bg-red-50 dark:bg-red-500/5' : ''}>
                    <TableCell className="font-medium whitespace-nowrap">
                      {leave.name}
                      {leave.conflict && leave.status === 'pending' && <span className="text-red-500 ml-1 text-xs">{t('leave.conflict')}</span>}
                    </TableCell>
                    <TableCell className="text-muted-foreground whitespace-nowrap">{leave.dept}</TableCell>
                    <TableCell className="whitespace-nowrap">{leave.type}</TableCell>
                    <TableCell className="text-sm tabular-nums whitespace-nowrap">{leave.from}{leave.from !== leave.to ? ` ~ ${leave.to}` : ''}</TableCell>
                    <TableCell className="text-center">{leave.days}</TableCell>
                    <TableCell className="text-center">{leave.balance}</TableCell>
                    <TableCell>{STATUS_BADGE[leave.status]}</TableCell>
                    <TableCell className="min-w-45">
                      {leave.status === 'pending' ? (
                        <AiRecommendationCell leave={leave} allLeaves={leaveRequests} t={t} />
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {leave.status === 'pending' && (
                        <div className="flex gap-1 justify-end">
                          <Button size="sm" variant="outline" className="h-7 text-xs text-emerald-600" onClick={() => handleApprove(leave)}>{t('leave.approve')}</Button>
                          <Button size="sm" variant="outline" className="h-7 text-xs text-red-600" onClick={() => handleReject(leave)}>{t('leave.reject')}</Button>
                        </div>
                      )}
                      {leave.status === 'approved' && <span className="text-xs text-muted-foreground">{t('leave.approved_by', { name: leave.approvedBy })}</span>}
                      {leave.status === 'rejected' && <span className="text-xs text-muted-foreground">{leave.reason}</span>}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="payroll">
          <Card>
            <CardHeader><CardTitle className="text-sm font-semibold heading-font">{t('leave.monthly_payroll_summary')}</CardTitle></CardHeader>
            <CardContent>
              {Object.values(payrollSummary).length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">{t('leave.no_approved')}</p>
              ) : (
                <div className="rounded-lg border border-border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t('common.employee')}</TableHead>
                        <TableHead>{t('common.department')}</TableHead>
                        <TableHead>{t('leave.leave_type')}</TableHead>
                        <TableHead className="text-center">{t('leave.total_days')}</TableHead>
                        <TableHead className="text-right">{t('leave.deduction')}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {Object.values(payrollSummary).map(row => (
                        <TableRow key={row.name}>
                          <TableCell className="font-medium">{row.name}</TableCell>
                          <TableCell className="text-muted-foreground">{row.dept}</TableCell>
                          <TableCell>{row.types.join(', ')}</TableCell>
                          <TableCell className="text-center">{row.days}</TableCell>
                          <TableCell className="text-right tabular-nums">
                            {row.types.includes('Personal Leave') ? `RM ${(row.days * 120).toLocaleString()}` : '-'}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <AlertDialog open={!!conflictDialog} onOpenChange={() => setConflictDialog(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('leave.conflict_title')}</AlertDialogTitle>
            <AlertDialogDescription>
              {conflictDialog && t('leave.conflict_desc', { name: conflictDialog.name })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={() => conflictDialog && doApprove(conflictDialog)}>{t('leave.approve_anyway')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
