import { useState, useEffect } from 'react'
import { FileBarChart, Download, TrendingUp, TrendingDown, Package } from 'lucide-react'
import toast from 'react-hot-toast'
import { getStockReport } from '../api/reportApi'
import { exportToCSV } from '../utils/exportUtils'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Reports() {
  const [period, setPeriod] = useState('daily')
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(false)

  const fetchReport = async (p) => {
    setLoading(true)
    try {
      const res = await getStockReport({ type: p || period })
      setReport(res.data.data)
    } catch {
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchReport() }, [])

  const handlePeriodChange = (p) => {
    setPeriod(p)
    fetchReport(p)
  }

  const exportStockCSV = () => {
    if (!report) return
    const data = report.products.map((p) => ({
      'Product Code': p.productCode,
      'Product Name': p.productName,
      Category: p.category,
      'Quantity In Stock': p.quantityInStock,
      'Unit Price': p.unitPrice,
      Supplier: p.supplierName,
    }))
    exportToCSV(data, `stock-report-${period}`)
    toast.success('Stock report exported as CSV')
  }

  const exportTransactionsCSV = () => {
    if (!report?.transactions) return
    const data = report.transactions.map((t) => ({
      'Product Code': t.productCode,
      'Warehouse Code': t.warehouseCode,
      Date: new Date(t.transactionDate).toLocaleDateString(),
      Quantity: t.quantityMoved,
      Type: t.transactionType,
    }))
    exportToCSV(data, `transactions-${period}`)
    toast.success('Transactions report exported as CSV')
  }

  const periods = [
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
    { value: 'monthly', label: 'Monthly' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reports</h1>
          <p className="text-sm text-slate-500 mt-1">View and export inventory reports</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportStockCSV} className="px-3 py-2 text-sm border border-slate-200 rounded-xl hover:bg-slate-50 flex items-center gap-2">
            <Download className="w-4 h-4 text-indigo-600" /> Stock Report (CSV)
          </button>
          <button onClick={exportTransactionsCSV} className="px-3 py-2 text-sm border border-slate-200 rounded-xl hover:bg-slate-50 flex items-center gap-2">
            <Download className="w-4 h-4 text-indigo-600" /> Transactions (CSV)
          </button>
        </div>
      </div>

      <div className="flex gap-2 bg-white rounded-2xl border border-slate-200 p-1.5 shadow-sm w-fit">
        {periods.map((p) => (
          <button
            key={p.value}
            onClick={() => handlePeriodChange(p.value)}
            className={`px-4 py-2 text-sm font-medium rounded-xl transition-colors ${
              period === p.value ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {loading ? <LoadingSpinner text="Generating report..." /> : report ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center mb-3">
                <Package className="w-5 h-5 text-indigo-600" />
              </div>
              <p className="text-2xl font-bold text-slate-900">{report.summary.totalProducts}</p>
              <p className="text-sm text-slate-500">Total Products</p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center mb-3">
                <TrendingUp className="w-5 h-5 text-teal-600" />
              </div>
              <p className="text-2xl font-bold text-teal-600">{report.summary.totalStockIn}</p>
              <p className="text-sm text-slate-500">Stock In ({report.summary.stockInCount} transactions)</p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center mb-3">
                <TrendingDown className="w-5 h-5 text-red-600" />
              </div>
              <p className="text-2xl font-bold text-red-600">{report.summary.totalStockOut}</p>
              <p className="text-sm text-slate-500">Stock Out ({report.summary.stockOutCount} transactions)</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h2 className="font-semibold text-slate-900">Available Stock</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium text-slate-500">Code</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-500">Product</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-500">Category</th>
                    <th className="text-right px-4 py-3 font-medium text-slate-500">Qty In Stock</th>
                    <th className="text-right px-4 py-3 font-medium text-slate-500">Unit Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {report.products.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 text-indigo-600 font-medium">{p.productCode}</td>
                      <td className="px-4 py-3">{p.productName}</td>
                      <td className="px-4 py-3"><span className="px-2 py-1 bg-indigo-50 text-indigo-600 text-xs rounded-lg">{p.category}</span></td>
                      <td className={`px-4 py-3 text-right font-medium ${p.quantityInStock < 10 ? 'text-red-600' : ''}`}>{p.quantityInStock}</td>
                      <td className="px-4 py-3 text-right">{Number(p.unitPrice).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h2 className="font-semibold text-slate-900">Recent Transactions ({period})</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium text-slate-500">Product</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-500">Warehouse</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-500">Date</th>
                    <th className="text-right px-4 py-3 font-medium text-slate-500">Qty</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-500">Type</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {report.transactions.length === 0 ? (
                    <tr><td colSpan={5} className="text-center py-8 text-slate-400">No transactions this period</td></tr>
                  ) : report.transactions.map((t) => (
                    <tr key={t._id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 text-indigo-600 font-medium">{t.productCode}</td>
                      <td className="px-4 py-3">{t.warehouseCode}</td>
                      <td className="px-4 py-3 text-slate-500">{new Date(t.transactionDate).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-right font-medium">{t.quantityMoved}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 text-xs rounded-lg font-medium ${
                          t.transactionType === 'Stock In' ? 'bg-teal-50 text-teal-600' : 'bg-red-50 text-red-600'
                        }`}>{t.transactionType}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : null}
    </div>
  )
}
