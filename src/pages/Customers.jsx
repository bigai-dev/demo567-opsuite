import { useState } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SearchInput } from '@/components/SearchInput'
import { useOpSuiteStore } from '@/store'
import { useToast } from '@/components/ToastProvider'
import { useI18n } from '@/i18n'

export function Customers() {
  const { customers, addCustomer } = useOpSuiteStore()
  const { addToast } = useToast()
  const { t } = useI18n()
  const [search, setSearch] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [viewCustomer, setViewCustomer] = useState(null)
  const [newCust, setNewCust] = useState({ name: '', phone: '', email: '', address: '' })

  const totalCustomers = customers.length
  const totalRevenue = customers.reduce((s, c) => s + (c.totalSpent || 0), 0)

  const filtered = customers.filter(c => {
    if (!search) return true
    const q = search.toLowerCase()
    return c.name.toLowerCase().includes(q) || c.phone.includes(q) || c.email.toLowerCase().includes(q)
  })

  const handleCreate = () => {
    if (!newCust.name) return
    addCustomer({ ...newCust, totalSpent: 0, lastTransaction: null })
    addToast(t('customers.added_toast', { name: newCust.name }), 'success')
    setNewCust({ name: '', phone: '', email: '', address: '' })
    setCreateOpen(false)
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div><h2 className="demo-page-header text-foreground">{t('customers.title')}</h2><p className="text-muted-foreground text-sm mt-0.5">{t('customers.subtitle')}</p></div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <Card><CardContent className="p-4 text-center"><p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">{t('customers.total_customers')}</p><p className="text-2xl font-bold tabular-nums mt-1">{totalCustomers}</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">{t('customers.total_revenue')}</p><p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums mt-1">RM {totalRevenue.toLocaleString()}</p></CardContent></Card>
        <Card className="hidden sm:block"><CardContent className="p-4 text-center"><p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">{t('customers.avg_per_customer')}</p><p className="text-2xl font-bold tabular-nums mt-1">RM {totalCustomers > 0 ? Math.round(totalRevenue / totalCustomers).toLocaleString() : 0}</p></CardContent></Card>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <SearchInput value={search} onChange={setSearch} placeholder={t('customers.search_placeholder')} />
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild><Button size="sm" className="ml-auto">{t('customers.new_customer')}</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{t('customers.add_customer')}</DialogTitle></DialogHeader>
            <div className="space-y-4 py-2">
              <div><Label>{t('customers.company_name')}</Label><Input value={newCust.name} onChange={e => setNewCust(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Syarikat ABC Sdn Bhd" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>{t('customers.phone')}</Label><Input value={newCust.phone} onChange={e => setNewCust(p => ({ ...p, phone: e.target.value }))} placeholder="03-1234 5678" /></div>
                <div><Label>{t('customers.email')}</Label><Input type="email" value={newCust.email} onChange={e => setNewCust(p => ({ ...p, email: e.target.value }))} placeholder="info@company.com" /></div>
              </div>
              <div><Label>{t('customers.address')}</Label><Input value={newCust.address} onChange={e => setNewCust(p => ({ ...p, address: e.target.value }))} placeholder={t('customers.address')} /></div>
            </div>
            <DialogFooter><Button onClick={handleCreate}>{t('customers.add_customer')}</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-lg border border-border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="whitespace-nowrap">{t('invoices.customer')}</TableHead>
              <TableHead className="whitespace-nowrap">{t('customers.phone')}</TableHead>
              <TableHead className="whitespace-nowrap">{t('customers.email')}</TableHead>
              <TableHead className="text-right whitespace-nowrap">{t('customers.total_spent')}</TableHead>
              <TableHead className="whitespace-nowrap">{t('customers.last_transaction')}</TableHead>
              <TableHead className="text-right whitespace-nowrap">{t('common.actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map(c => (
              <TableRow key={c.id}>
                <TableCell className="font-medium whitespace-nowrap">{c.name}</TableCell>
                <TableCell className="text-muted-foreground whitespace-nowrap">{c.phone || '—'}</TableCell>
                <TableCell className="text-muted-foreground whitespace-nowrap">{c.email || '—'}</TableCell>
                <TableCell className="text-right tabular-nums font-semibold text-emerald-600 whitespace-nowrap">RM {(c.totalSpent || 0).toLocaleString()}</TableCell>
                <TableCell className="tabular-nums text-muted-foreground whitespace-nowrap">{c.lastTransaction || '—'}</TableCell>
                <TableCell className="text-right"><Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setViewCustomer(c)}>{t('common.view')}</Button></TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">{search ? t('customers.no_results') : t('customers.empty')}</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>

      <Dialog open={viewCustomer !== null} onOpenChange={() => setViewCustomer(null)}>
        <DialogContent className="max-w-md">
          {viewCustomer && (
            <>
              <DialogHeader><DialogTitle className="heading-font">{viewCustomer.name}</DialogTitle></DialogHeader>
              <div className="space-y-4 mt-2">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><p className="text-muted-foreground text-xs uppercase font-semibold tracking-wide">{t('customers.phone')}</p><p className="font-medium mt-0.5">{viewCustomer.phone || '—'}</p></div>
                  <div><p className="text-muted-foreground text-xs uppercase font-semibold tracking-wide">{t('customers.email')}</p><p className="font-medium mt-0.5">{viewCustomer.email || '—'}</p></div>
                </div>
                {viewCustomer.address && <div className="text-sm"><p className="text-muted-foreground text-xs uppercase font-semibold tracking-wide">{t('customers.address')}</p><p className="font-medium mt-0.5">{viewCustomer.address}</p></div>}
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-lg p-3 text-center" style={{ background: 'rgba(16,185,129,0.08)' }}><p className="text-xs font-semibold text-muted-foreground">{t('customers.total_spent')}</p><p className="heading-font tabular-nums mt-1 font-bold" style={{ color: '#047857' }}>RM {(viewCustomer.totalSpent || 0).toLocaleString()}</p></div>
                  <div className="rounded-lg p-3 text-center" style={{ background: 'rgba(37,99,235,0.08)' }}><p className="text-xs font-semibold text-muted-foreground">{t('customers.last_transaction')}</p><p className="heading-font tabular-nums mt-1 font-bold">{viewCustomer.lastTransaction || '—'}</p></div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
