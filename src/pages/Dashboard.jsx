import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { KpiCard } from '@/components/KpiCard'
import { ChartCard } from '@/components/ChartCard'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useOpSuiteStore } from '@/store'
import { ACTIVITIES } from '@/data'
import { useDarkMode } from '@/lib/hooks/use-dark-mode'
import { useChartTheme } from '@/lib/hooks/use-chart-theme'
import { useI18n } from '@/i18n'
import { generateInsights } from '@/lib/ai-insights'
import { AiInsightsPanel } from '@/components/AiInsightCard'

const DOT_COLORS = {
  purple: 'bg-purple-500',
  green: 'bg-emerald-500',
  amber: 'bg-amber-500',
  red: 'bg-red-500',
}

export function Dashboard() {
  const { t } = useI18n()
  const store = useOpSuiteStore()
  const { leaveRequests, reportsGenerated, getFinanceSummary, getExpenseByCategory, getInvoiceSummary, employees, getTodayAttendance, customers } = store
  const { isDark } = useDarkMode()
  const theme = useChartTheme('opsuite', isDark)

  const pendingCount = leaveRequests.filter(l => l.status === 'pending').length
  const { totalExpense, totalIncome, netProfit } = getFinanceSummary()
  const expenseByCategory = getExpenseByCategory()
  const { totalBilled, totalPaid, totalPending, totalOverdue } = getInvoiceSummary()
  const todayAttendance = getTodayAttendance()
  const presentCount = todayAttendance.length
  const absentCount = employees.length - presentCount

  const leaveData = [
    { name: 'Pending', value: leaveRequests.filter(l => l.status === 'pending').length, color: '#F59E0B' },
    { name: 'Approved', value: leaveRequests.filter(l => l.status === 'approved').length, color: '#10B981' },
    { name: 'Rejected', value: leaveRequests.filter(l => l.status === 'rejected').length, color: '#EF4444' },
  ].filter(d => d.value > 0)

  return (
    <div className="page-enter space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="demo-page-header text-foreground">{t('dashboard.title')}</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{new Date().toLocaleDateString('en-MY', { year: 'numeric', month: 'long', day: 'numeric' })} · {t('dashboard.subtitle')}</p>
        </div>
      </div>

      {/* Row 1: Financial KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="sm:col-span-2 lg:col-span-1 stagger-item">
          <KpiCard title={t('dashboard.net_profit')} value={netProfit} prefix="RM " color="purple" hero
            icon={<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/></svg>}
          />
        </div>
        <div className="stagger-item">
          <KpiCard title={t('dashboard.pending_invoices')} value={totalPending} prefix="RM " color="amber"
            icon={<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/></svg>}
          />
        </div>
        <div className="stagger-item">
          <KpiCard title={t('dashboard.overdue')} value={totalOverdue} prefix="RM " color="red"
            icon={<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>}
          />
        </div>
        <div className="stagger-item">
          <KpiCard title={t('dashboard.customers')} value={customers.length} suffix={` ${t('dashboard.total')}`} color="blue"
            icon={<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>}
          />
        </div>
      </div>

      {/* Row 2: Staff & Operations KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="stagger-item">
          <KpiCard title={t('dashboard.staff_present')} value={presentCount} suffix={` / ${employees.length}`} color="green"
            icon={<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></svg>}
          />
        </div>
        <div className="stagger-item">
          <KpiCard title={t('dashboard.leave_pending')} value={pendingCount} suffix={` ${t('dashboard.requests')}`} color="amber"
            icon={<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>}
          />
        </div>
        <div className="stagger-item">
          <KpiCard title={t('dashboard.total_income')} value={totalIncome} prefix="RM " color="green"
            icon={<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>}
          />
        </div>
        <div className="stagger-item">
          <KpiCard title={t('dashboard.reports')} value={reportsGenerated} suffix={` ${t('dashboard.generated')}`} color="purple"
            icon={<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ChartCard title={t('dashboard.leave_status')} className="stagger-item">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={leaveData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="value" animationDuration={800}>
                  {leaveData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: theme.bg, border: `1px solid ${theme.grid}`, borderRadius: 10, fontSize: 13 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-4 -mt-1">
              {leaveData.map(d => (
                <span key={d.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="w-2 h-2 rounded-full" style={{ background: d.color }} />
                  {d.name} ({d.value})
                </span>
              ))}
            </div>
          </ChartCard>

          <ChartCard title={t('dashboard.expenses_by_cat')} className="stagger-item">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={expenseByCategory} layout="vertical" margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={theme.grid} horizontal={false} />
                <XAxis type="number" tick={{ fill: theme.muted, fontSize: 11 }} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                <YAxis type="category" dataKey="name" width={80} tick={{ fill: theme.text, fontSize: 12 }} />
                <Tooltip contentStyle={{ background: theme.bg, border: `1px solid ${theme.grid}`, borderRadius: 10, fontSize: 13 }} formatter={v => `RM ${v.toLocaleString()}`} />
                <Bar dataKey="value" name="Amount" radius={[0, 5, 5, 0]} fill={theme.primary} animationDuration={800} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        <Card className="stagger-item">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold heading-font">{t('dashboard.recent_activity')}</CardTitle>
          </CardHeader>
          <CardContent className="max-h-80 overflow-y-auto">
            <div className="space-y-4">
              {ACTIVITIES.map((a, i) => (
                <div key={i} className="flex gap-3 relative">
                  {i < ACTIVITIES.length - 1 && <div className="absolute left-1.25 top-5 bottom-0 w-px bg-border" />}
                  <div className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 relative z-10 ${DOT_COLORS[a.dot] || 'bg-gray-400'}`} />
                  <div>
                    <p className="text-sm leading-snug">{a.text}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{a.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* AI Insights Panel */}
      <Card className="stagger-item">
        <CardContent className="p-5">
          <AiInsightsPanel insights={generateInsights(store, t)} />
        </CardContent>
      </Card>
    </div>
  )
}
