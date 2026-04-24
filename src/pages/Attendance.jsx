import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useOpSuiteStore } from '@/store'
import { useToast } from '@/components/ToastProvider'
import { useI18n } from '@/i18n'

const STATUS_STYLE = (t) => ({
  'on-time': <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/20">{t('attendance.on_time')}</Badge>,
  'late': <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/20">{t('attendance.late')}</Badge>,
})

export function Attendance() {
  const { employees, clockIn, clockOut, getTodayAttendance } = useOpSuiteStore()
  const { addToast } = useToast()
  const { t } = useI18n()

  const todayAttendance = getTodayAttendance()
  const clockedInIds = todayAttendance.map(a => a.employeeId)
  const presentCount = todayAttendance.length
  const lateCount = todayAttendance.filter(a => a.status === 'late').length
  const absentCount = employees.length - presentCount
  const badges = STATUS_STYLE(t)

  const handleClockIn = (emp) => {
    const success = clockIn(emp.id)
    addToast(success ? t('attendance.clocked_in', { name: emp.name }) : t('attendance.already_clocked', { name: emp.name }), success ? 'success' : 'warning')
  }

  const handleClockOut = (emp) => {
    clockOut(emp.id)
    addToast(t('attendance.clocked_out', { name: emp.name }), 'info')
  }

  const getAttendanceRecord = (empId) => todayAttendance.find(a => a.employeeId === empId)

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div>
        <h2 className="demo-page-header text-foreground">{t('attendance.title')}</h2>
        <p className="text-muted-foreground text-sm mt-0.5">{new Date().toLocaleDateString('en-MY', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card><CardContent className="p-4 text-center"><p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">{t('attendance.total_staff')}</p><p className="text-2xl font-bold tabular-nums mt-1">{employees.length}</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">{t('attendance.present')}</p><p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums mt-1">{presentCount}</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">{t('attendance.late')}</p><p className="text-2xl font-bold text-amber-600 dark:text-amber-400 tabular-nums mt-1">{lateCount}</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">{t('attendance.absent')}</p><p className="text-2xl font-bold text-red-600 dark:text-red-400 tabular-nums mt-1">{absentCount}</p></CardContent></Card>
      </div>

      <Card>
        <CardContent className="p-4">
          <p className="text-sm font-semibold heading-font mb-3">{t('attendance.quick_clockin')}</p>
          <div className="flex flex-wrap gap-2">
            {employees.filter(e => !clockedInIds.includes(e.id)).map(emp => (
              <Button key={emp.id} variant="outline" size="sm" className="gap-1.5" onClick={() => handleClockIn(emp)}>
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                {emp.name}
              </Button>
            ))}
            {employees.filter(e => !clockedInIds.includes(e.id)).length === 0 && (
              <p className="text-sm text-muted-foreground">{t('attendance.all_clocked_in')}</p>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="rounded-lg border border-border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('common.employee')}</TableHead>
              <TableHead>{t('common.department')}</TableHead>
              <TableHead>{t('attendance.role')}</TableHead>
              <TableHead className="text-center">{t('attendance.clock_in')}</TableHead>
              <TableHead className="text-center">{t('attendance.clock_out')}</TableHead>
              <TableHead className="text-center">{t('common.status')}</TableHead>
              <TableHead className="text-right">{t('common.actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {employees.map(emp => {
              const record = getAttendanceRecord(emp.id)
              return (
                <TableRow key={emp.id}>
                  <TableCell className="font-medium">{emp.name}</TableCell>
                  <TableCell className="text-muted-foreground">{emp.dept}</TableCell>
                  <TableCell className="text-muted-foreground">{emp.role}</TableCell>
                  <TableCell className="text-center tabular-nums">{record ? record.clockIn : <span className="text-muted-foreground">—</span>}</TableCell>
                  <TableCell className="text-center tabular-nums">{record?.clockOut || <span className="text-muted-foreground">—</span>}</TableCell>
                  <TableCell className="text-center">{record ? badges[record.status] : <Badge variant="outline" className="text-red-600 border-red-200 dark:border-red-500/20">{t('attendance.absent')}</Badge>}</TableCell>
                  <TableCell className="text-right">
                    {!record ? (
                      <Button size="sm" variant="outline" className="h-7 text-xs text-emerald-600" onClick={() => handleClockIn(emp)}>{t('attendance.clock_in')}</Button>
                    ) : !record.clockOut ? (
                      <Button size="sm" variant="outline" className="h-7 text-xs text-amber-600" onClick={() => handleClockOut(emp)}>{t('attendance.clock_out')}</Button>
                    ) : (
                      <span className="text-xs text-muted-foreground">{t('common.done')}</span>
                    )}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
