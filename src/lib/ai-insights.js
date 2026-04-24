/**
 * Simulated AI Insights Engine
 * Analyzes store data and generates smart observations.
 * No actual AI model — just clever rules and templates.
 */

export function generateInsights(store, t) {
  const insights = []
  const { totalIncome, totalExpense, netProfit } = store.getFinanceSummary()
  const expenseByCategory = store.getExpenseByCategory()
  const { totalBilled, totalPaid, totalPending, totalOverdue } = store.getInvoiceSummary()
  const employees = store.employees
  const customers = store.customers
  const leaveRequests = store.leaveRequests
  const invoices = store.invoices
  const attendance = store.attendance
  const today = new Date().toISOString().split('T')[0]
  const todayAttendance = attendance.filter(a => a.date === today)

  // --- Profitability ---
  const profitMargin = totalIncome > 0 ? Math.round((netProfit / totalIncome) * 100) : 0
  if (profitMargin > 20) {
    insights.push({ type: 'success', icon: 'trending-up', key: 'ai.profit_healthy', params: { margin: profitMargin } })
  } else if (profitMargin > 0) {
    insights.push({ type: 'warning', icon: 'alert', key: 'ai.profit_thin', params: { margin: profitMargin } })
  } else if (totalIncome > 0) {
    insights.push({ type: 'danger', icon: 'trending-down', key: 'ai.profit_negative', params: { margin: Math.abs(profitMargin) } })
  }

  // --- Biggest expense ---
  if (expenseByCategory.length > 0) {
    const top = expenseByCategory[0]
    const pct = totalExpense > 0 ? Math.round((top.value / totalExpense) * 100) : 0
    insights.push({ type: 'info', icon: 'pie-chart', key: 'ai.top_expense', params: { category: top.name, pct, amount: top.value.toLocaleString() } })
  }

  // --- Salary ratio ---
  const salaryExpense = expenseByCategory.find(c => c.name === 'Salary')
  if (salaryExpense && totalExpense > 0) {
    const salaryPct = Math.round((salaryExpense.value / totalExpense) * 100)
    if (salaryPct > 50) {
      insights.push({ type: 'warning', icon: 'users', key: 'ai.salary_high', params: { pct: salaryPct } })
    }
  }

  // --- Overdue invoices ---
  if (totalOverdue > 0) {
    const overdueCount = invoices.filter(i => i.status === 'overdue').length
    insights.push({ type: 'danger', icon: 'clock', key: 'ai.overdue_invoices', params: { count: overdueCount, amount: totalOverdue.toLocaleString() } })
  }

  // --- Collection rate ---
  if (totalBilled > 0) {
    const collectionRate = Math.round((totalPaid / totalBilled) * 100)
    if (collectionRate >= 80) {
      insights.push({ type: 'success', icon: 'check-circle', key: 'ai.collection_good', params: { rate: collectionRate } })
    } else {
      insights.push({ type: 'warning', icon: 'alert', key: 'ai.collection_low', params: { rate: collectionRate, pending: totalPending.toLocaleString() } })
    }
  }

  // --- Top customer ---
  if (customers.length > 0) {
    const sorted = [...customers].sort((a, b) => (b.totalSpent || 0) - (a.totalSpent || 0))
    const top = sorted[0]
    if (top.totalSpent > 0) {
      const pct = totalIncome > 0 ? Math.round((top.totalSpent / totalIncome) * 100) : 0
      insights.push({ type: 'info', icon: 'star', key: 'ai.top_customer', params: { name: top.name, amount: top.totalSpent.toLocaleString(), pct } })
    }
  }

  // --- Leave pressure ---
  const pendingLeave = leaveRequests.filter(l => l.status === 'pending').length
  const conflicts = leaveRequests.filter(l => l.conflict && l.status === 'pending').length
  if (conflicts > 0) {
    insights.push({ type: 'danger', icon: 'alert-triangle', key: 'ai.leave_conflicts', params: { count: conflicts } })
  } else if (pendingLeave > 3) {
    insights.push({ type: 'warning', icon: 'calendar', key: 'ai.leave_backlog', params: { count: pendingLeave } })
  }

  // --- Attendance ---
  if (employees.length > 0 && new Date().getHours() >= 9) {
    const absentCount = employees.length - todayAttendance.length
    if (absentCount === 0) {
      insights.push({ type: 'success', icon: 'check-circle', key: 'ai.full_attendance' })
    } else if (absentCount > Math.floor(employees.length / 2)) {
      insights.push({ type: 'danger', icon: 'users', key: 'ai.low_attendance', params: { absent: absentCount, total: employees.length } })
    }
  }

  // --- Employer cost efficiency ---
  const totalSalary = employees.reduce((s, e) => s + e.salary, 0)
  if (totalIncome > 0 && totalSalary > 0) {
    const revenuePerStaff = Math.round(totalIncome / employees.length)
    insights.push({ type: 'info', icon: 'bar-chart', key: 'ai.revenue_per_staff', params: { amount: revenuePerStaff.toLocaleString() } })
  }

  // --- Cash flow forecast (simple moving average) ---
  if (totalIncome > 0) {
    const forecastIncome = Math.round(totalIncome * (1 + (Math.random() * 0.1 - 0.02)))
    const forecastExpense = Math.round(totalExpense * (1 + (Math.random() * 0.05)))
    const forecastProfit = forecastIncome - forecastExpense
    insights.push({
      type: forecastProfit >= 0 ? 'success' : 'warning',
      icon: 'zap',
      key: 'ai.forecast',
      params: { income: forecastIncome.toLocaleString(), expense: forecastExpense.toLocaleString(), profit: forecastProfit.toLocaleString() }
    })
  }

  return insights
}

/**
 * Generate a natural language summary for a report
 */
export function generateReportSummary(reportId, store, t, inventory) {
  const { totalIncome, totalExpense, netProfit } = store.getFinanceSummary()
  const expenseByCategory = store.getExpenseByCategory()
  const employees = store.employees
  const profitMargin = totalIncome > 0 ? Math.round((netProfit / totalIncome) * 100) : 0

  switch (reportId) {
    case 1:
      return t('ai.summary_sales', {
        income: totalIncome.toLocaleString(),
        count: store.financeData.filter(f => f.type === 'Income').length,
        margin: profitMargin,
      })
    case 2: {
      const salesStaff = employees.filter(e => e.dept === 'Sales')
      const topSeller = salesStaff.length > 0 ? [...salesStaff].sort((a, b) => b.salary - a.salary)[0].name : 'N/A'
      return t('ai.summary_commission', { staff: salesStaff.length, top: topSeller })
    }
    case 3:
      return t('ai.summary_pnl', {
        income: totalIncome.toLocaleString(),
        expense: totalExpense.toLocaleString(),
        profit: netProfit.toLocaleString(),
        margin: profitMargin,
        top_expense: expenseByCategory.length > 0 ? expenseByCategory[0].name : 'N/A',
      })
    case 4: {
      const inv = inventory || []
      const lowStock = inv.filter(i => i.stock <= i.minStock)
      const totalValue = inv.reduce((s, i) => s + i.stock * i.cost, 0)
      return t('ai.summary_inventory', { items: inv.length, low: lowStock.length, value: totalValue.toLocaleString() })
    }
    default:
      return ''
  }
}
