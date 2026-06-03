import { useState, useEffect } from 'react'
import { Plus, Search, RefreshCw, MapPin } from 'lucide-react'
import toast from 'react-hot-toast'
import { getWarehouses, createWarehouse } from '../api/warehouseApi'
import { validateName, validateRequired } from '../utils/validation'
import Modal from '../components/Modal'
import Pagination from '../components/Pagination'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Warehouses() {
  const [warehouses, setWarehouses] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({ total: 0, pages: 1 })
  const [showModal, setShowModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const [form, setForm] = useState({ warehouseName: '', warehouseLocation: '' })
  const [errors, setErrors] = useState({})

  const fetchWarehouses = async (p = page, s = search) => {
    setLoading(true)
    try {
      const res = await getWarehouses({ page: p, limit: 5, search: s })
      setWarehouses(res.data.data)
      setPagination(res.data.pagination)
    } catch {
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchWarehouses() }, [])

  const handleSearch = () => { setPage(1); fetchWarehouses(1, search) }
  const handlePageChange = (p) => { setPage(p); fetchWarehouses(p, search) }

  const resetForm = () => { setForm({ warehouseName: '', warehouseLocation: '' }); setErrors({}) }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const validateForm = () => {
    const errs = {
      warehouseName: validateName(form.warehouseName, 'Warehouse name'),
      warehouseLocation: validateRequired(form.warehouseLocation, 'Warehouse location'),
    }
    setErrors(errs)
    return !Object.values(errs).some(Boolean)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return
    setSubmitting(true)
    try {
      await createWarehouse(form)
      toast.success('Warehouse added successfully')
      setShowModal(false)
      fetchWarehouses(1, search)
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
          <h1 className="text-2xl font-bold text-slate-900">Warehouses</h1>
          <p className="text-sm text-slate-500 mt-1">Manage warehouse locations</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { resetForm(); setShowModal(true) }} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-xl flex items-center gap-2"><Plus className="w-4 h-4" /> Add Warehouse</button>
        </div>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSearch()} placeholder="Search warehouses..." className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" />
        </div>
        <button onClick={handleSearch} className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-xl">Search</button>
        <button onClick={() => { setSearch(''); setPage(1); fetchWarehouses(1, '') }} className="p-2.5 border border-slate-200 rounded-xl hover:bg-slate-50"><RefreshCw className="w-4 h-4 text-slate-500" /></button>
      </div>

      {loading ? <LoadingSpinner text="Loading warehouses..." /> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {warehouses.length === 0 ? (
            <div className="col-span-full text-center py-12 text-slate-400 bg-white rounded-2xl border border-slate-200">No warehouses found</div>
          ) : warehouses.map((w) => (
            <div key={w._id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-indigo-600" />
                </div>
                <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg">{w.warehouseCode}</span>
              </div>
              <h3 className="font-semibold text-slate-900 mb-1">{w.warehouseName}</h3>
              <p className="text-sm text-slate-500">{w.warehouseLocation}</p>
            </div>
          ))}
        </div>
      )}

      <Pagination page={page} pages={pagination.pages} onPageChange={handlePageChange} />

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add New Warehouse">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Warehouse Name</label>
            <input type="text" name="warehouseName" value={form.warehouseName} onChange={handleChange}
                className={`w-full px-3 py-2.5 rounded-xl border ${errors.warehouseName ? 'border-red-400' : 'border-slate-200'} text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20`} />
            {errors.warehouseName && <p className="text-xs text-red-600 mt-1">{errors.warehouseName}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Warehouse Location</label>
            <input type="text" name="warehouseLocation" value={form.warehouseLocation} onChange={handleChange}
                className={`w-full px-3 py-2.5 rounded-xl border ${errors.warehouseLocation ? 'border-red-400' : 'border-slate-200'} text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20`} />
            {errors.warehouseLocation && <p className="text-xs text-red-600 mt-1">{errors.warehouseLocation}</p>}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl">Cancel</button>
            <button type="submit" disabled={submitting} className="px-4 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl disabled:opacity-60">
              {submitting ? 'Saving...' : 'Save Warehouse'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
