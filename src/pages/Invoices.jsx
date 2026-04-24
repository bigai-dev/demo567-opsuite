import { useState } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { SearchInput } from '@/components/SearchInput'
import { useOpSuiteStore } from '@/store'
import { useToast } from '@/components/ToastProvider'
import { exportInvoicePdf } from '@/lib/export-pdf'
import { useI18n } from '@/i18n'

function getInvoiceTotal(invoice) {
  return invoice.items.reduce((t, i) => t + i.qty * i.price, 0)
}

export function Invoices() {
  const { invoices, addInvoice, markInvoicePaid, getInvoiceSummary } = useOpSuiteStore()
  const { addToast } = useToast()
  const { t } = useI18n()
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [viewInvoice, setViewInvoice] = useState(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [newInv, setNewInv] = useState({ customer: '', items: [{ desc: '', qty: '', price: '' }] })

  const STATUS_BADGE = {
    paid: <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/20">{t('common.paid')}</Badge>,
    pending: <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/20">{t('common.pending')}</Badge>,
    overdue: <Badge className="bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/20">{t('common.overdue')}</Badge>,
  }

  const { totalBilled, totalPaid, totalPending, totalOverdue } = getInvoiceSummary()

  const filtered = invoices.filter(inv => {
    const matchStatus = filter === 'all' || inv.status === filter
    const matchSearch = !search || inv.customer.toLowerCase().includes(search.toLowerCase()) || inv.id.toLowerCase().includes(search.toLowerCase())
    return matchStatus && matchSearch
  })

  const handleAddItem = () => setNewInv(prev => ({ ...prev, items: [...prev.items, { desc: '', qty: '', price: '' }] }))
  const handleRemoveItem = (idx) => { if (newInv.items.length <= 1) return; setNewInv(prev => ({ ...prev, items: prev.items.filter((_, i) => i !== idx) })) }
  const handleItemChange = (idx, field, value) => setNewInv(prev => ({ ...prev, items: prev.items.map((item, i) => i === idx ? { ...item, [field]: value } : item) }))

  const handleCreate = () => {
    if (!newInv.customer || newInv.items.some(i => !i.desc || !i.qty || !i.price)) return
    const nextNum = invoices.length + 1
    const invoice = { id: `INV-${String(nextNum).padStart(3, '0')}`, date: new Date().toISOString().split('T')[0], customer: newInv.customer, items: newInv.items.map(i => ({ desc: i.desc, qty: Number(i.qty), price: Number(i.price) })), status: 'pending', paidDate: null }
    addInvoice(invoice)
    addToast(t('invoices.created_toast', { id: invoice.id, customer: invoice.customer }), 'success')
    setNewInv({ customer: '', items: [{ desc: '', qty: '', price: '' }] })
    setCreateOpen(false)
  }

  const handleMarkPaid = (inv) => {
    markInvoicePaid(inv.id)
    addToast(t('invoices.paid_toast', { id: inv.id }), 'success')
    setViewInvoice(null)
    import('canvas-confetti').then(m => m.default({ particleCount: 40, spread: 50, origin: { y: 0.7 }, colors: ['#10B981', '#34D399'] }))
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card><CardContent className="p-4 text-center"><p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">{t('invoices.total_billed')}</p><p className="text-lg font-bold tabular-nums mt-1">RM {totalBilled.toLocaleString()}</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">{t('invoices.collected')}</p><p className="text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums mt-1">RM {totalPaid.toLocaleString()}</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">{t('common.pending')}</p><p className="text-lg font-bold text-amber-600 dark:text-amber-400 tabular-nums mt-1">RM {totalPending.toLocaleString()}</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">{t('common.overdue')}</p><p className="text-lg font-bold text-red-600 dark:text-red-400 tabular-nums mt-1">RM {totalOverdue.toLocaleString()}</p></CardContent></Card>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex gap-1">
          {['all', 'pending', 'paid', 'overdue'].map(f => (
            <Button key={f} variant={filter === f ? 'default' : 'outline'} size="sm" onClick={() => setFilter(f)}>
              {f === 'all' ? t('common.all') : t(`common.${f}`)}
            </Button>
          ))}
        </div>
        <SearchInput value={search} onChange={setSearch} placeholder={t('invoices.search_placeholder')} />
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild><Button size="sm" className="ml-auto">{t('invoices.new_invoice')}</Button></DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>{t('invoices.create')}</DialogTitle></DialogHeader>
            <div className="space-y-4 py-2">
              <div><Label>{t('invoices.customer_name')}</Label><Input value={newInv.customer} onChange={e => setNewInv(prev => ({ ...prev, customer: e.target.value }))} placeholder="e.g. Syarikat ABC Sdn Bhd" /></div>
              <div>
                <Label>{t('invoices.line_items')}</Label>
                <div className="space-y-2 mt-1">
                  {newInv.items.map((item, idx) => (
                    <div key={idx} className="flex gap-2 items-end">
                      <div className="flex-1">{idx === 0 && <span className="text-xs text-muted-foreground">{t('common.description')}</span>}<Input value={item.desc} onChange={e => handleItemChange(idx, 'desc', e.target.value)} placeholder={t('common.description')} /></div>
                      <div className="w-20">{idx === 0 && <span className="text-xs text-muted-foreground">{t('invoices.qty')}</span>}<Input type="number" value={item.qty} onChange={e => handleItemChange(idx, 'qty', e.target.value)} placeholder="0" /></div>
                      <div className="w-24">{idx === 0 && <span className="text-xs text-muted-foreground">{t('invoices.price_rm')}</span>}<Input type="number" value={item.price} onChange={e => handleItemChange(idx, 'price', e.target.value)} placeholder="0.00" /></div>
                      {newInv.items.length > 1 && <Button variant="ghost" size="icon" className="h-9 w-9 text-red-500 shrink-0" onClick={() => handleRemoveItem(idx)}><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg></Button>}
                    </div>
                  ))}
                  <Button variant="outline" size="sm" onClick={handleAddItem}>{t('invoices.add_item')}</Button>
                </div>
              </div>
              {newInv.items.some(i => i.qty && i.price) && (
                <div className="flex justify-between text-sm font-semibold pt-2 border-t border-border"><span>{t('invoices.subtotal')}</span><span className="tabular-nums">RM {newInv.items.reduce((tt, i) => tt + (Number(i.qty) || 0) * (Number(i.price) || 0), 0).toLocaleString()}</span></div>
              )}
            </div>
            <DialogFooter><Button onClick={handleCreate}>{t('invoices.create_invoice')}</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-lg border border-border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('invoices.invoice_no')}</TableHead>
              <TableHead>{t('common.date')}</TableHead>
              <TableHead>{t('invoices.customer')}</TableHead>
              <TableHead>{t('invoices.items')}</TableHead>
              <TableHead className="text-right">{t('common.amount')}</TableHead>
              <TableHead>{t('common.status')}</TableHead>
              <TableHead className="text-right">{t('common.actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map(inv => (
              <TableRow key={inv.id} className={inv.status === 'overdue' ? 'bg-red-50 dark:bg-red-500/5' : ''}>
                <TableCell className="font-medium font-mono text-sm">{inv.id}</TableCell>
                <TableCell className="tabular-nums text-muted-foreground">{inv.date}</TableCell>
                <TableCell>{inv.customer}</TableCell>
                <TableCell className="text-muted-foreground">{inv.items.length} {inv.items.length > 1 ? t('invoices.items_plural') : t('invoices.item')}</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">RM {getInvoiceTotal(inv).toLocaleString()}</TableCell>
                <TableCell>{STATUS_BADGE[inv.status]}</TableCell>
                <TableCell className="text-right"><Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setViewInvoice(inv)}>{t('common.view')}</Button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={viewInvoice !== null} onOpenChange={() => setViewInvoice(null)}>
        <DialogContent className="max-w-lg">
          {viewInvoice && (
            <>
              <DialogHeader><DialogTitle className="heading-font flex items-center gap-3">{viewInvoice.id}{STATUS_BADGE[viewInvoice.status]}</DialogTitle></DialogHeader>
              <div className="space-y-4 mt-2">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><p className="text-muted-foreground">{t('invoices.customer')}</p><p className="font-medium">{viewInvoice.customer}</p></div>
                  <div><p className="text-muted-foreground">{t('common.date')}</p><p className="font-medium tabular-nums">{viewInvoice.date}</p></div>
                  {viewInvoice.paidDate && <div><p className="text-muted-foreground">{t('invoices.paid_on')}</p><p className="font-medium tabular-nums text-emerald-600">{viewInvoice.paidDate}</p></div>}
                </div>
                <Separator />
                <Table>
                  <TableHeader><TableRow><TableHead>{t('common.description')}</TableHead><TableHead className="text-center">{t('invoices.qty')}</TableHead><TableHead className="text-right">{t('invoices.price_rm')}</TableHead><TableHead className="text-right">{t('common.total')}</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {viewInvoice.items.map((item, i) => (
                      <TableRow key={i}><TableCell>{item.desc}</TableCell><TableCell className="text-center tabular-nums">{item.qty}</TableCell><TableCell className="text-right tabular-nums">RM {item.price.toLocaleString()}</TableCell><TableCell className="text-right font-semibold tabular-nums">RM {(item.qty * item.price).toLocaleString()}</TableCell></TableRow>
                    ))}
                  </TableBody>
                </Table>
                <Separator />
                <div className="flex justify-between text-base font-bold"><span>{t('common.total')}</span><span className="tabular-nums heading-font">RM {getInvoiceTotal(viewInvoice).toLocaleString()}</span></div>
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1 gap-2" onClick={() => { exportInvoicePdf(viewInvoice); addToast(t('invoices.downloading'), 'info') }}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                    {t('common.download_pdf')}
                  </Button>
                  {viewInvoice.status !== 'paid' && <Button className="flex-1" onClick={() => handleMarkPaid(viewInvoice)}>{t('invoices.mark_paid')}</Button>}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
