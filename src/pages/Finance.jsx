import { useState } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { SearchInput } from '@/components/SearchInput'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useOpSuiteStore } from '@/store'
import { useToast } from '@/components/ToastProvider'
import { useI18n } from '@/i18n'

const EXPENSE_CATS = ['Raw Materials', 'Rent', 'Salary', 'Utilities', 'Transport', 'Miscellaneous']
const INCOME_CATS = ['Product Sales', 'Service Revenue']

export function Finance() {
  const { financeData, addFinanceRecord, getFinanceSummary } = useOpSuiteStore()
  const { addToast } = useToast()
  const { t } = useI18n()
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [newRecord, setNewRecord] = useState({ type: 'Expense', cat: '', amount: '', desc: '', date: new Date().toISOString().split('T')[0] })

  const { totalIncome, totalExpense, netProfit } = getFinanceSummary()
  const filtered = financeData.filter(f => {
    const matchType = filter === 'all' || f.type === filter
    const matchSearch = !search || f.desc.toLowerCase().includes(search.toLowerCase()) || f.cat.toLowerCase().includes(search.toLowerCase())
    return matchType && matchSearch
  })

  const handleAdd = () => {
    if (!newRecord.cat || !newRecord.amount || !newRecord.desc) return
    addFinanceRecord({ type: newRecord.type, cat: newRecord.cat, amount: Number(newRecord.amount), desc: newRecord.desc, date: newRecord.date })
    addToast(t('finance.record_added', { type: newRecord.type.toLowerCase() }), 'success')
    setNewRecord({ type: 'Expense', cat: '', amount: '', desc: '', date: new Date().toISOString().split('T')[0] })
    setDialogOpen(false)
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card><CardContent className="p-4 text-center"><p className="text-sm text-muted-foreground">{t('finance.total_income')}</p><p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">RM {totalIncome.toLocaleString()}</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><p className="text-sm text-muted-foreground">{t('finance.total_expenses')}</p><p className="text-xl font-bold text-red-600 dark:text-red-400 tabular-nums">RM {totalExpense.toLocaleString()}</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><p className="text-sm text-muted-foreground">{t('finance.net_profit')}</p><p className={`text-xl font-bold tabular-nums ${netProfit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>RM {netProfit.toLocaleString()}</p></CardContent></Card>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex gap-1">
          {['all', 'Income', 'Expense'].map(f => (
            <Button key={f} variant={filter === f ? 'default' : 'outline'} size="sm" onClick={() => setFilter(f)}>
              {f === 'all' ? t('common.all') : t(`common.${f.toLowerCase()}`)}
            </Button>
          ))}
        </div>
        <SearchInput value={search} onChange={setSearch} placeholder={t('finance.search_placeholder')} />
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild><Button size="sm" className="ml-auto">{t('finance.new_record')}</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{t('finance.add_record')}</DialogTitle></DialogHeader>
            <div className="space-y-4 py-2">
              <div className="flex gap-2">
                <Button variant={newRecord.type === 'Expense' ? 'default' : 'outline'} size="sm" onClick={() => setNewRecord(r => ({ ...r, type: 'Expense', cat: '' }))}>{t('common.expense')}</Button>
                <Button variant={newRecord.type === 'Income' ? 'default' : 'outline'} size="sm" onClick={() => setNewRecord(r => ({ ...r, type: 'Income', cat: '' }))}>{t('common.income')}</Button>
              </div>
              <div>
                <Label>{t('common.category')}</Label>
                <Select value={newRecord.cat} onValueChange={v => setNewRecord(r => ({ ...r, cat: v }))}>
                  <SelectTrigger><SelectValue placeholder={t('finance.select_category')} /></SelectTrigger>
                  <SelectContent>{(newRecord.type === 'Expense' ? EXPENSE_CATS : INCOME_CATS).map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>{t('finance.amount_rm')}</Label><Input type="number" value={newRecord.amount} onChange={e => setNewRecord(r => ({ ...r, amount: e.target.value }))} placeholder="0" /></div>
              <div><Label>{t('common.description')}</Label><Input value={newRecord.desc} onChange={e => setNewRecord(r => ({ ...r, desc: e.target.value }))} placeholder={t('finance.brief_desc')} /></div>
              <div><Label>{t('common.date')}</Label><Input type="date" value={newRecord.date} onChange={e => setNewRecord(r => ({ ...r, date: e.target.value }))} /></div>
            </div>
            <DialogFooter><Button onClick={handleAdd}>{t('common.confirm')}</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-lg border border-border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('common.date')}</TableHead>
              <TableHead>{t('common.type')}</TableHead>
              <TableHead>{t('common.category')}</TableHead>
              <TableHead>{t('common.description')}</TableHead>
              <TableHead className="text-right">{t('common.amount')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map(record => (
              <TableRow key={record.id}>
                <TableCell className="tabular-nums text-muted-foreground">{record.date}</TableCell>
                <TableCell>
                  <Badge variant={record.type === 'Income' ? 'default' : 'outline'} className={record.type === 'Income' ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/20' : 'bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/20'}>
                    {t(`common.${record.type.toLowerCase()}`)}
                  </Badge>
                </TableCell>
                <TableCell>{record.cat}</TableCell>
                <TableCell>{record.desc}</TableCell>
                <TableCell className={`text-right font-semibold tabular-nums ${record.type === 'Income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                  {record.type === 'Income' ? '+' : '-'} RM {record.amount.toLocaleString()}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
