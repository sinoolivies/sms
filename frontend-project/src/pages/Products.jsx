import { useState, useEffect } from 'react'
import { Plus, Search, Package, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'
import { getProducts, createProduct } from '../api/productApi'
import { validateName, validatePositiveNumber, validateRequired } from '../utils/validation'
import Modal from '../components/Modal'
import Pagination from '../components/Pagination'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Products() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({ total: 0, pages: 1 })
  const [showModal, setShowModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const [form, setForm] = useState({
    productName: '', category: '', quantityInStock: '', unitPrice: '', supplierName: '', dateReceived: '',
  })
  const [errors, setErrors] = useState({})

  const fetchProducts = async (p = page, s = search) => {
    setLoading(true)
    try {
      const res = await getProducts({ page: p, limit: 5, search: s })
      setProducts(res.data.data)
      setPagination(res.data.pagination)
    } catch {
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchProducts() }, [])

  const handleSearch = () => {
    setPage(1)
    fetchProducts(1, search)
  }

  const handlePageChange = (p) => {
    setPage(p)
    fetchProducts(p, search)
  }

  const resetForm = () => {
    const today = new Date().toISOString().split('T')[0]
    setForm({ productName: '', category: '', quantityInStock: '', unitPrice: '', supplierName: '', dateReceived: today })
    setErrors({})
  }

  const openModal = () => { resetForm(); setShowModal(true) }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const validateForm = () => {
    const errs = {
      productName: validateName(form.productName, 'Product name'),
      category: validateRequired(form.category, 'Category'),
      quantityInStock: validatePositiveNumber(form.quantityInStock, 'Quantity'),
      unitPrice: validatePositiveNumber(form.unitPrice, 'Unit price'),
      supplierName: validateName(form.supplierName, 'Supplier name'),
      dateReceived: form.dateReceived ? '' : 'Date received is required',
    }
    setErrors(errs)
    return !Object.values(errs).some(Boolean)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return
    setSubmitting(true)
    try {
      await createProduct(form)
      toast.success('Product added successfully')
      setShowModal(false)
      fetchProducts(1, search)
      setPage(1)
    } catch {
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Products</h1>
          <p className="text-sm text-slate-500 mt-1">Manage your product inventory</p>
        </div>
        <div className="flex gap-2">
          <button onClick={openModal} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-xl flex items-center gap-2 transition-colors">
            <Plus className="w-4 h-4" /> Add Product
          </button>
        </div>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text" value={search} onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Search products..." className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
        </div>
        <button onClick={handleSearch} className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-xl transition-colors">Search</button>
        <button onClick={() => { setSearch(''); setPage(1); fetchProducts(1, '') }} className="p-2.5 border border-slate-200 rounded-xl hover:bg-slate-50"><RefreshCw className="w-4 h-4 text-slate-500" /></button>
      </div>

      {loading ? <LoadingSpinner text="Loading products..." /> : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-slate-500">Code</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-500">Name</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-500">Category</th>
                  <th className="text-right px-4 py-3 font-medium text-slate-500">Qty</th>
                  <th className="text-right px-4 py-3 font-medium text-slate-500">Price</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-500">Supplier</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-500">Date Received</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-12 text-slate-400">No products found</td></tr>
                ) : products.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-indigo-600">{p.productCode}</td>
                    <td className="px-4 py-3">{p.productName}</td>
                    <td className="px-4 py-3"><span className="px-2 py-1 bg-indigo-50 text-indigo-600 text-xs rounded-lg">{p.category}</span></td>
                    <td className={`px-4 py-3 text-right font-medium ${p.quantityInStock < 10 ? 'text-red-600' : 'text-slate-900'}`}>{p.quantityInStock}</td>
                    <td className="px-4 py-3 text-right">{Number(p.unitPrice).toLocaleString()}</td>
                    <td className="px-4 py-3">{p.supplierName}</td>
                    <td className="px-4 py-3 text-slate-500">{new Date(p.dateReceived).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t border-slate-100 text-sm text-slate-400">Total: {pagination.total} products</div>
        </div>
      )}

      <Pagination page={page} pages={pagination.pages} onPageChange={handlePageChange} />

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add New Product">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Product Name</label>
              <input type="text" name="productName" value={form.productName} onChange={handleChange}
                className={`w-full px-3 py-2.5 rounded-xl border ${errors.productName ? 'border-red-400' : 'border-slate-200'} text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20`} />
              {errors.productName && <p className="text-xs text-red-600 mt-1">{errors.productName}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
              <input type="text" name="category" value={form.category} onChange={handleChange}
                className={`w-full px-3 py-2.5 rounded-xl border ${errors.category ? 'border-red-400' : 'border-slate-200'} text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20`} />
              {errors.category && <p className="text-xs text-red-600 mt-1">{errors.category}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Quantity In Stock</label>
              <input type="number" name="quantityInStock" value={form.quantityInStock} onChange={handleChange} min="0"
                className={`w-full px-3 py-2.5 rounded-xl border ${errors.quantityInStock ? 'border-red-400' : 'border-slate-200'} text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20`} />
              {errors.quantityInStock && <p className="text-xs text-red-600 mt-1">{errors.quantityInStock}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Unit Price (RWF)</label>
              <input type="number" name="unitPrice" value={form.unitPrice} onChange={handleChange} min="0" step="0.01"
                className={`w-full px-3 py-2.5 rounded-xl border ${errors.unitPrice ? 'border-red-400' : 'border-slate-200'} text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20`} />
              {errors.unitPrice && <p className="text-xs text-red-600 mt-1">{errors.unitPrice}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Supplier Name</label>
              <input type="text" name="supplierName" value={form.supplierName} onChange={handleChange}
                className={`w-full px-3 py-2.5 rounded-xl border ${errors.supplierName ? 'border-red-400' : 'border-slate-200'} text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20`} />
              {errors.supplierName && <p className="text-xs text-red-600 mt-1">{errors.supplierName}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Date Received</label>
              <input type="date" name="dateReceived" value={form.dateReceived} onChange={handleChange}
                className={`w-full px-3 py-2.5 rounded-xl border ${errors.dateReceived ? 'border-red-400' : 'border-slate-200'} text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20`} />
              {errors.dateReceived && <p className="text-xs text-red-600 mt-1">{errors.dateReceived}</p>}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl">Cancel</button>
            <button type="submit" disabled={submitting} className="px-4 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl disabled:opacity-60">
              {submitting ? 'Saving...' : 'Save Product'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
