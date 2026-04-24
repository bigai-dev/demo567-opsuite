import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DEFAULT_LEAVE_REQUESTS, DEFAULT_FINANCE_DATA, DEFAULT_INVOICES, DEFAULT_COMPANY_PROFILE, DEFAULT_EMPLOYEES, DEFAULT_CUSTOMERS } from './data'

export const useOpSuiteStore = create(
  persist(
    (set, get) => ({
      companyProfile: structuredClone(DEFAULT_COMPANY_PROFILE),
      employees: structuredClone(DEFAULT_EMPLOYEES),
      customers: structuredClone(DEFAULT_CUSTOMERS),
      attendance: [],
      leaveRequests: structuredClone(DEFAULT_LEAVE_REQUESTS),
      financeData: structuredClone(DEFAULT_FINANCE_DATA),
      invoices: structuredClone(DEFAULT_INVOICES),
      reportsGenerated: 8,

      // Company Profile
      updateCompanyProfile: (profile) => {
        set({ companyProfile: { ...get().companyProfile, ...profile } })
      },

      // Customers
      addCustomer: (customer) => {
        set(state => ({
          customers: [{ ...customer, id: Math.max(0, ...state.customers.map(c => c.id)) + 1 }, ...state.customers],
        }))
      },
      updateCustomer: (id, data) => {
        set(state => ({
          customers: state.customers.map(c => c.id === id ? { ...c, ...data } : c),
        }))
      },

      // Attendance
      clockIn: (employeeId) => {
        const now = new Date()
        const today = now.toISOString().split('T')[0]
        const existing = get().attendance.find(a => a.employeeId === employeeId && a.date === today)
        if (existing) return false
        set(state => ({
          attendance: [...state.attendance, {
            id: Date.now(),
            employeeId,
            date: today,
            clockIn: now.toLocaleTimeString('en-MY', { hour: '2-digit', minute: '2-digit' }),
            clockOut: null,
            status: now.getHours() > 9 ? 'late' : 'on-time',
          }],
        }))
        return true
      },
      clockOut: (employeeId) => {
        const today = new Date().toISOString().split('T')[0]
        const now = new Date().toLocaleTimeString('en-MY', { hour: '2-digit', minute: '2-digit' })
        set(state => ({
          attendance: state.attendance.map(a =>
            a.employeeId === employeeId && a.date === today && !a.clockOut
              ? { ...a, clockOut: now }
              : a
          ),
        }))
      },
      getTodayAttendance: () => {
        const today = new Date().toISOString().split('T')[0]
        return get().attendance.filter(a => a.date === today)
      },

      approveLeave: (id) => {
        set(state => ({
          leaveRequests: state.leaveRequests.map(l =>
            l.id === id ? { ...l, status: 'approved', approvedBy: 'Boss' } : l
          ),
        }))
      },

      rejectLeave: (id, reason) => {
        set(state => ({
          leaveRequests: state.leaveRequests.map(l =>
            l.id === id ? { ...l, status: 'rejected', reason } : l
          ),
        }))
      },

      addFinanceRecord: (record) => {
        set(state => ({
          financeData: [
            { ...record, id: Math.max(0, ...state.financeData.map(f => f.id)) + 1 },
            ...state.financeData,
          ],
        }))
      },

      addInvoice: (invoice) => {
        const invoiceTotal = invoice.items.reduce((t, i) => t + i.qty * i.price, 0)
        set(state => ({
          invoices: [invoice, ...state.invoices],
          customers: state.customers.map(c =>
            c.name === invoice.customer
              ? { ...c, totalSpent: (c.totalSpent || 0) + invoiceTotal, lastTransaction: invoice.date }
              : c
          ),
        }))
      },

      markInvoicePaid: (id) => {
        set(state => ({
          invoices: state.invoices.map(inv =>
            inv.id === id ? { ...inv, status: 'paid', paidDate: new Date().toISOString().split('T')[0] } : inv
          ),
        }))
      },

      getInvoiceSummary: () => {
        const invoices = get().invoices
        const totalBilled = invoices.reduce((s, inv) => s + inv.items.reduce((t, i) => t + i.qty * i.price, 0), 0)
        const totalPaid = invoices.filter(i => i.status === 'paid').reduce((s, inv) => s + inv.items.reduce((t, i) => t + i.qty * i.price, 0), 0)
        const totalPending = invoices.filter(i => i.status === 'pending').reduce((s, inv) => s + inv.items.reduce((t, i) => t + i.qty * i.price, 0), 0)
        const totalOverdue = invoices.filter(i => i.status === 'overdue').reduce((s, inv) => s + inv.items.reduce((t, i) => t + i.qty * i.price, 0), 0)
        return { totalBilled, totalPaid, totalPending, totalOverdue }
      },

      generateReport: () => {
        set(state => ({ reportsGenerated: state.reportsGenerated + 1 }))
      },

      getPendingCount: () => get().leaveRequests.filter(l => l.status === 'pending').length,

      getFinanceSummary: () => {
        const data = get().financeData
        const totalIncome = data.filter(f => f.type === 'Income').reduce((s, f) => s + f.amount, 0)
        const totalExpense = data.filter(f => f.type === 'Expense').reduce((s, f) => s + f.amount, 0)
        return { totalIncome, totalExpense, netProfit: totalIncome - totalExpense }
      },

      getExpenseByCategory: () => {
        const data = get().financeData.filter(f => f.type === 'Expense')
        const map = {}
        data.forEach(f => { map[f.cat] = (map[f.cat] || 0) + f.amount })
        return Object.entries(map)
          .map(([name, value]) => ({ name, value }))
          .sort((a, b) => b.value - a.value)
      },

      getNotifications: () => {
        const state = get()
        const notifs = []
        const pending = state.leaveRequests.filter(l => l.status === 'pending').length
        if (pending > 0) notifs.push({ text: `${pending} leave request(s) pending approval` })
        const conflicts = state.leaveRequests.filter(l => l.conflict && l.status === 'pending')
        conflicts.forEach(l => notifs.push({ text: `${l.name}'s leave has a scheduling conflict` }))
        const overdue = state.invoices.filter(i => i.status === 'overdue')
        if (overdue.length > 0) notifs.push({ text: `${overdue.length} overdue invoice(s) need attention` })
        const pendingInv = state.invoices.filter(i => i.status === 'pending')
        if (pendingInv.length > 0) {
          const total = pendingInv.reduce((s, inv) => s + inv.items.reduce((t, i) => t + i.qty * i.price, 0), 0)
          notifs.push({ text: `RM ${total.toLocaleString()} in pending invoices` })
        }
        const today = new Date().toISOString().split('T')[0]
        const todayAtt = state.attendance.filter(a => a.date === today)
        const absent = state.employees.length - todayAtt.length
        if (absent > 0 && new Date().getHours() >= 9) notifs.push({ text: `${absent} staff not clocked in yet` })
        return notifs
      },

      resetAll: () => {
        set({
          companyProfile: structuredClone(DEFAULT_COMPANY_PROFILE),
          employees: structuredClone(DEFAULT_EMPLOYEES),
          customers: structuredClone(DEFAULT_CUSTOMERS),
          attendance: [],
          leaveRequests: structuredClone(DEFAULT_LEAVE_REQUESTS),
          financeData: structuredClone(DEFAULT_FINANCE_DATA),
          invoices: structuredClone(DEFAULT_INVOICES),
          reportsGenerated: 8,
        })
      },
    }),
    { name: 'opsuite_store' }
  )
)
