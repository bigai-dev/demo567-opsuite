export const DEFAULT_COMPANY_PROFILE = {
  name: 'My Company Sdn Bhd',
  regNo: '',
  address: '',
  phone: '',
  email: '',
  bankName: '',
  bankAccount: '',
}

export const DEFAULT_EMPLOYEES = [
  { id: 1, name: 'Ahmad', dept: 'Kitchen', role: 'Chef', salary: 2800, startDate: '2024-06-01' },
  { id: 2, name: 'Siti', dept: 'Front Desk', role: 'Receptionist', salary: 2200, startDate: '2024-09-15' },
  { id: 3, name: 'Wei Jie', dept: 'Kitchen', role: 'Cook', salary: 2500, startDate: '2025-01-10' },
  { id: 4, name: 'Mei Ling', dept: 'Finance', role: 'Accountant', salary: 3200, startDate: '2024-03-01' },
  { id: 5, name: 'Raju', dept: 'Logistics', role: 'Driver', salary: 2400, startDate: '2024-07-20' },
  { id: 6, name: 'Jenny', dept: 'Sales', role: 'Sales Exec', salary: 2600, startDate: '2025-02-01' },
  { id: 7, name: 'David', dept: 'Sales', role: 'Senior Sales', salary: 3500, startDate: '2023-11-01' },
]

export const DEFAULT_CUSTOMERS = [
  { id: 1, name: 'Syarikat Bina Jaya Sdn Bhd', phone: '03-7123 4567', email: 'purchasing@binajaya.com.my', address: 'Lot 12, Jalan Industri, Shah Alam', totalSpent: 47600, lastTransaction: '2026-03-28' },
  { id: 2, name: 'KL Metal Works', phone: '03-6234 5678', email: 'order@klmetal.com', address: '22, Jalan Besi, Kepong', totalSpent: 15200, lastTransaction: '2026-03-05' },
  { id: 3, name: 'Pembinaan Utama Sdn Bhd', phone: '03-8345 6789', email: 'admin@pembinaanutama.my', address: 'No 5, Jalan Pembina, Cyberjaya', totalSpent: 2150, lastTransaction: '2026-03-15' },
  { id: 4, name: 'Projek Mega Engineering', phone: '012-345 6789', email: 'info@projekmega.com', address: '88, Jalan Mega, Petaling Jaya', totalSpent: 6400, lastTransaction: '2026-03-20' },
  { id: 5, name: 'Wiring Solutions M Sdn Bhd', phone: '016-789 0123', email: 'sales@wiringsolutions.my', address: 'B-3-5, Dataran Prima, Kelana Jaya', totalSpent: 18400, lastTransaction: '2026-03-24' },
]

export const DEFAULT_LEAVE_REQUESTS = [
  { id: 1, name: 'Ahmad', dept: 'Kitchen', type: 'Annual Leave', from: '2026-04-01', to: '2026-04-03', days: 3, balance: 10, status: 'pending', conflict: false },
  { id: 2, name: 'Siti', dept: 'Front Desk', type: 'Medical Leave', from: '2026-03-28', to: '2026-03-28', days: 1, balance: 14, status: 'pending', conflict: false },
  { id: 3, name: 'Wei Jie', dept: 'Kitchen', type: 'Annual Leave', from: '2026-04-01', to: '2026-04-02', days: 2, balance: 8, status: 'pending', conflict: true },
  { id: 4, name: 'Mei Ling', dept: 'Finance', type: 'Personal Leave', from: '2026-03-25', to: '2026-03-25', days: 1, balance: 12, status: 'approved', approvedBy: 'Boss' },
  { id: 5, name: 'Raju', dept: 'Logistics', type: 'Annual Leave', from: '2026-03-20', to: '2026-03-21', days: 2, balance: 6, status: 'approved', approvedBy: 'Boss' },
  { id: 6, name: 'Jenny', dept: 'Sales', type: 'Medical Leave', from: '2026-03-22', to: '2026-03-22', days: 1, balance: 13, status: 'rejected', reason: '3 staff already on leave that day' },
  { id: 7, name: 'David', dept: 'Sales', type: 'Annual Leave', from: '2026-04-07', to: '2026-04-08', days: 2, balance: 9, status: 'pending', conflict: false },
]

export const DEFAULT_FINANCE_DATA = [
  { id: 1, date: '2026-03-01', type: 'Income', cat: 'Product Sales', amount: 28500, desc: 'Steel Pipe wholesale' },
  { id: 2, date: '2026-03-03', type: 'Expense', cat: 'Raw Materials', amount: 12000, desc: 'Steel procurement' },
  { id: 3, date: '2026-03-05', type: 'Income', cat: 'Product Sales', amount: 15200, desc: 'Aluminium Sheet order' },
  { id: 4, date: '2026-03-07', type: 'Expense', cat: 'Rent', amount: 5000, desc: 'Office + warehouse rent' },
  { id: 5, date: '2026-03-10', type: 'Income', cat: 'Service Revenue', amount: 3800, desc: 'Cutting & fabrication fee' },
  { id: 6, date: '2026-03-12', type: 'Expense', cat: 'Salary', amount: 18000, desc: 'Staff salary' },
  { id: 7, date: '2026-03-15', type: 'Income', cat: 'Product Sales', amount: 22100, desc: 'Stainless Bolt bulk order' },
  { id: 8, date: '2026-03-18', type: 'Expense', cat: 'Utilities', amount: 1800, desc: 'Water & electricity' },
  { id: 9, date: '2026-03-20', type: 'Income', cat: 'Product Sales', amount: 9600, desc: 'PVC Pipe order' },
  { id: 10, date: '2026-03-22', type: 'Expense', cat: 'Transport', amount: 2400, desc: 'Delivery charges' },
  { id: 11, date: '2026-03-24', type: 'Income', cat: 'Product Sales', amount: 18400, desc: 'Copper Wire order' },
  { id: 12, date: '2026-03-24', type: 'Expense', cat: 'Miscellaneous', amount: 800, desc: 'Office supplies' },
]

export const ACTIVITIES = [
  { text: 'System auto-generated "Monthly P&L Report"', time: 'Just now', dot: 'purple' },
  { text: 'Boss approved Mei Ling\'s personal leave', time: '2 hours ago', dot: 'green' },
  { text: 'New income: Copper Wire order RM 18,400', time: '5 hours ago', dot: 'green' },
  { text: 'Leave conflict — Kitchen already has Ahmad on leave Apr 1', time: '6 hours ago', dot: 'amber' },
  { text: 'Jenny\'s medical leave rejected — 3 staff already on leave', time: '1 day ago', dot: 'red' },
  { text: 'System auto-generated "Daily Sales Report"', time: '1 day ago', dot: 'purple' },
  { text: 'Boss approved Raju\'s annual leave', time: '2 days ago', dot: 'green' },
  { text: 'New expense: Delivery charges RM 2,400', time: '2 days ago', dot: 'amber' },
]

export const DEFAULT_INVOICES = [
  { id: 'INV-001', date: '2026-03-01', customer: 'Syarikat Bina Jaya Sdn Bhd', items: [{ desc: 'Steel Pipe 2"', qty: 100, price: 185 }, { desc: 'Elbow Joint', qty: 50, price: 12 }], status: 'paid', paidDate: '2026-03-05' },
  { id: 'INV-002', date: '2026-03-05', customer: 'KL Metal Works', items: [{ desc: 'Aluminium Sheet 4x8', qty: 20, price: 380 }, { desc: 'Cutting fee', qty: 20, price: 15 }], status: 'paid', paidDate: '2026-03-10' },
  { id: 'INV-003', date: '2026-03-15', customer: 'Pembinaan Utama Sdn Bhd', items: [{ desc: 'Stainless Bolt M10', qty: 500, price: 3.5 }, { desc: 'Washer M10', qty: 500, price: 0.8 }], status: 'paid', paidDate: '2026-03-18' },
  { id: 'INV-004', date: '2026-03-20', customer: 'Projek Mega Engineering', items: [{ desc: 'PVC Pipe 4"', qty: 200, price: 28 }, { desc: 'PVC Connector', qty: 100, price: 8 }], status: 'pending', paidDate: null },
  { id: 'INV-005', date: '2026-03-24', customer: 'Wiring Solutions M Sdn Bhd', items: [{ desc: 'Copper Wire 2.5mm (100m)', qty: 10, price: 1840 }], status: 'pending', paidDate: null },
  { id: 'INV-006', date: '2026-03-28', customer: 'Syarikat Bina Jaya Sdn Bhd', items: [{ desc: 'Steel Pipe 3"', qty: 50, price: 260 }, { desc: 'Flange 3"', qty: 50, price: 45 }], status: 'overdue', paidDate: null },
]

export const DEFAULT_INVENTORY = [
  { id: 1, name: 'Steel Pipe 2"', sku: 'SP-200', stock: 340, unit: 'pcs', minStock: 100, cost: 185, category: 'Steel' },
  { id: 2, name: 'Steel Pipe 3"', sku: 'SP-300', stock: 85, unit: 'pcs', minStock: 100, cost: 260, category: 'Steel' },
  { id: 3, name: 'Aluminium Sheet 4x8', sku: 'AS-48', stock: 12, unit: 'sheets', minStock: 20, cost: 380, category: 'Aluminium' },
  { id: 4, name: 'Stainless Bolt M10', sku: 'SB-M10', stock: 2400, unit: 'pcs', minStock: 500, cost: 3.5, category: 'Fasteners' },
  { id: 5, name: 'PVC Pipe 4"', sku: 'PV-400', stock: 520, unit: 'pcs', minStock: 200, cost: 28, category: 'PVC' },
  { id: 6, name: 'Copper Wire 2.5mm (100m)', sku: 'CW-25', stock: 8, unit: 'rolls', minStock: 15, cost: 1840, category: 'Electrical' },
  { id: 7, name: 'Elbow Joint 2"', sku: 'EJ-200', stock: 180, unit: 'pcs', minStock: 50, cost: 12, category: 'Fittings' },
  { id: 8, name: 'Flange 3"', sku: 'FL-300', stock: 45, unit: 'pcs', minStock: 30, cost: 45, category: 'Fittings' },
  { id: 9, name: 'Washer M10', sku: 'WS-M10', stock: 5000, unit: 'pcs', minStock: 1000, cost: 0.8, category: 'Fasteners' },
  { id: 10, name: 'PVC Connector 4"', sku: 'PC-400', stock: 60, unit: 'pcs', minStock: 80, cost: 8, category: 'PVC' },
]

export const REPORT_TEMPLATES = [
  { id: 1, name: 'Daily Sales Report', desc: 'Today\'s revenue, avg order value, top products', icon: 'sales', color: 'blue' },
  { id: 2, name: 'Monthly Commission Report', desc: 'Staff performance, commission calculation, ranking', icon: 'commission', color: 'green' },
  { id: 3, name: 'Monthly P&L Report', desc: 'Revenue, expenses, net profit, comparison', icon: 'pnl', color: 'purple' },
  { id: 4, name: 'Inventory Status Report', desc: 'Current stock, low-stock alerts, reorder suggestions', icon: 'inventory', color: 'amber' },
]
