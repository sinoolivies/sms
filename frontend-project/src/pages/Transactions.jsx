import { useState, useEffect } from 'react'
import { Plus, Search, RefreshCw, Edit2, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { getTransactions, createTransaction, updateTransaction, deleteTransaction, getTransaction } from '../api/transactionApi'
import { getAllProducts } from '../api/productApi'
import { getAllWarehouses } from '../api/warehouseApi'
import { validateRequired, validatePositiveNumber } from '../utils/validation'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import Pagination from '../components/Pagination'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Transactions() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({ total: 0, pages: 1 })
  const [products, setProducts] = useState([])
  const [warehouses, setWarehouses] = useState([])

  const [showModal, setShowModal] = useState(false)
  const [editId, setEditId] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const [showDelete, setShowDelete] = useState(false)
  const [deleteId, setDeleteId] = useState(null)

  const [form, setForm] = useState({
    productCode: '', warehouseCode: '', transactionDate: '', quantityMoved: '', transactionType: 'Stock In',
  })
  const [errors, setErrors] = useState({})

  const fetchTransactions = async (p = page, s = search) => {
    setLoading(true)
    try {
      const res = await getTransactions({ page: p, limit: 5, search: s })
      setTransactions(res.data.data)
      setPagination(res.data.pagination)
    } catch {
    } finally {
      setLoading(false)
    }
  }

  const fetchRefs = async () => {
    try {
      const [pRes, wRes] = await Promise.all([getAllProducts(), getAllWarehouses()])
      setProducts(pRes.data.data)
      setWarehouses(wRes.data.data)
    } catch {}
  }

  useEffect(() => { fetchTransactions(); fetchRefs() }, [])

  const handleSearch = () => { setPage(1); fetchTransactions(1, search) }
  const handlePageChange = (p) => { setPage(p); fetchTransactions(p, search) }

  const resetForm = () => {
    const today = new Date().toISOString().split('T')[0]
    setForm({ productCode: '', warehouseCode: '', transactionDate: today, quantityMoved: '', transactionType: 'Stock In' })
    setErrors({})
    setEditId(null)
  }

  const openAdd = () => { resetForm(); setShowModal(true) }

  const openEdit = async (id) => {
    setEditId(id)
    try {
      const res = await getTransaction(id)
      const t = res.data.data
      setForm({
        productCode: t.productCode,
        warehouseCode: t.warehouseCode,
        transactionDate: new Date(t.transactionDate).toISOString().split('T')[0],
        quantityMoved: t.quantityMoved,
        transactionType: t.transactionType,
      })
      setErrors({})
      setShowModal(true)
    } catch {}
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const validateForm = () => {
    const errs = {
      productCode: form.productCode ? '' : 'Product is required',
      warehouseCode: form.warehouseCode ? '' : 'Warehouse is required',
      transactionDate: form.transactionDate ? '' : 'Transaction date is required',
      quantityMoved: validatePositiveNumber(form.quantityMoved, 'Quantity'),
      transactionType: form.transactionType ? '' : 'Transaction type is required',
    }
    setErrors(errs)
    return !Object.values(errs).some(Boolean)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return
    setSubmitting(true)
    try {
      const payload = { ...form, quantityMoved: Number(form.quantityMoved) }
      if (editId) {
        await updateTransaction(editId, payload)
        toast.success('Transaction updated')
      } else {
        await createTransaction(payload)
        toast.success('Transaction created')
      }
      setShowModal(false)
      fetchTransactions(1, search)
      setPage(1)
    } catch {
    } finally {
      setSubmitting(false)
    }
  }

  const confirmDelete = (id) => { setDeleteId(id); setShowDelete(true) }

  const handleDelete = async () => {
    try {
      await deleteTransaction(deleteId)
      toast.success('Transaction deleted')
      setShowDelete(false)
      setDeleteId(null)
      fetchTransactions(page, search)
    } catch {}
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Transactions</h1>
          <p className="text-sm text-slate-500 mt-1">Track stock movements (in/out)</p>
        </div>
        <div className="flex gap-2">
          <button onClick={openAdd} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-xl flex items-center gap-2"><Plus className="w-4 h-4" /> New Transaction</button>
        </div>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSearch()} placeholder="Search transactions..." className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" />
        </div>
        <button onClick={handleSearch} className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-xl">Search</button>
        <button onClick={() => { setSearch(''); setPage(1); fetchTransactions(1, '') }} className="p-2.5 border border-slate-200 rounded-xl hover:bg-slate-50"><RefreshCw className="w-4 h-4 text-slate-500" /></button>
      </div>

      {loading ? <LoadingSpinner text="Loading transactions..." /> : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-slate-500">Product</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-500">Warehouse</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-500">Date</th>
                  <th className="text-right px-4 py-3 font-medium text-slate-500">Quantity</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-500">Type</th>
                  <th className="text-right px-4 py-3 font-medium text-slate-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-12 text-slate-400">No transactions found</td></tr>
                ) : transactions.map((t) => (
                  <tr key={t._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                      <span className="text-indigo-600 font-medium">{t.productCode}</span>
                      <span className="text-slate-400 ml-1">({t.productName || 'N/A'})</span>
                    </td>
                    <td className="px-4 py-3">{t.warehouseCode}</td>
                    <td className="px-4 py-3 text-slate-500">{new Date(t.transactionDate).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-right font-medium">{t.quantityMoved}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs rounded-lg font-medium ${
                        t.transactionType === 'Stock In' ? 'bg-teal-50 text-teal-600' : 'bg-red-50 text-red-600'
                      }`}>
                        {t.transactionType}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => openEdit(t._id)} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Edit">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => confirmDelete(t._id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors ml-1" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t border-slate-100 text-sm text-slate-400">Total: {pagination.total} transactions</div>
        </div>
      )}

      <Pagination page={page} pages={pagination.pages} onPageChange={handlePageChange} />

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editId ? 'Edit Transaction' : 'New Transaction'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Product</label>
              <select name="productCode" value={form.productCode} onChange={handleChange}
                className={`w-full px-3 py-2.5 rounded-xl border ${errors.productCode ? 'border-red-400' : 'border-slate-200'} text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20`}>
                <option value="">Select product</option>
                {products.map((p) => (
                  <option key={p.productCode} value={p.productCode}>{p.productCode} - {p.productName}</option>
                ))}
              </select>
              {errors.productCode && <p className="text-xs text-red-600 mt-1">{errors.productCode}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Warehouse</label>
              <select name="warehouseCode" value={form.warehouseCode} onChange={handleChange}
                className={`w-full px-3 py-2.5 rounded-xl border ${errors.warehouseCode ? 'border-red-400' : 'border-slate-200'} text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20`}>
                <option value="">Select warehouse</option>
                {warehouses.map((w) => (
                  <option key={w.warehouseCode} value={w.warehouseCode}>{w.warehouseCode} - {w.warehouseName}</option>
                ))}
              </select>
              {errors.warehouseCode && <p className="text-xs text-red-600 mt-1">{errors.warehouseCode}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Transaction Date</label>
              <input type="date" name="transactionDate" value={form.transactionDate} onChange={handleChange}
                className={`w-full px-3 py-2.5 rounded-xl border ${errors.transactionDate ? 'border-red-400' : 'border-slate-200'} text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20`} />
              {errors.transactionDate && <p className="text-xs text-red-600 mt-1">{errors.transactionDate}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Quantity</label>
              <input type="number" name="quantityMoved" value={form.quantityMoved} onChange={handleChange} min="1"
                className={`w-full px-3 py-2.5 rounded-xl border ${errors.quantityMoved ? 'border-red-400' : 'border-slate-200'} text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20`} />
              {errors.quantityMoved && <p className="text-xs text-red-600 mt-1">{errors.quantityMoved}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Transaction Type</label>
              <select name="transactionType" value={form.transactionType} onChange={handleChange}
                className={`w-full px-3 py-2.5 rounded-xl border ${errors.transactionType ? 'border-red-400' : 'border-slate-200'} text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20`}>
                <option value="Stock In">Stock In</option>
                <option value="Stock Out">Stock Out</option>
              </select>
              {errors.transactionType && <p className="text-xs text-red-600 mt-1">{errors.transactionType}</p>}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl">Cancel</button>
            <button type="submit" disabled={submitting} className="px-4 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl disabled:opacity-60">
              {submitting ? 'Saving...' : editId ? 'Update Transaction' : 'Save Transaction'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={showDelete} onClose={() => setShowDelete(false)} onConfirm={handleDelete}
        title="Delete Transaction"
        message="Are you sure you want to delete this transaction? The stock quantity will be adjusted accordingly."
      />
    </div>
  )
}
