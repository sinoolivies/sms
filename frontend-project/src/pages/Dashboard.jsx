import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Package, Warehouse, ArrowLeftRight, AlertTriangle, TrendingUp, TrendingDown, PackageCheck } from 'lucide-react'
import { getProducts } from '../api/productApi'
import { getWarehouses } from '../api/warehouseApi'
import { getTransactions } from '../api/transactionApi'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Dashboard() {
  const [stats, setStats] = useState({ products: 0, warehouses: 0, transactions: 0, lowStock: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, whRes, transRes] = await Promise.all([
          getProducts({ limit: 1 }),
          getWarehouses({ limit: 1 }),
          getTransactions({ limit: 1 }),
        ])
        const prodFull = await getProducts({ limit: 1000 })
        const lowStockItems = prodFull.data.data.filter((p) => p.quantityInStock < 10)
        setStats({
          products: prodRes.data.pagination.total,
          warehouses: whRes.data.pagination.total,
          transactions: transRes.data.pagination.total,
          lowStock: lowStockItems.length,
        })
      } catch {
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) return <LoadingSpinner text="Loading dashboard..." />

  const cards = [
    { label: 'Total Products', value: stats.products, icon: Package, link: '/products', color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'Total Warehouses', value: stats.warehouses, icon: Warehouse, link: '/warehouses', color: 'text-teal-600', bg: 'bg-teal-50' },
    { label: 'Total Transactions', value: stats.transactions, icon: ArrowLeftRight, link: '/transactions', color: 'text-orange-600', bg: 'bg-orange-50' },
    { label: 'Low Stock Items', value: stats.lowStock, icon: AlertTriangle, link: '/products', color: 'text-red-600', bg: 'bg-red-50' },
  ]

  const recentActivity = [
    { label: 'Products', count: stats.products, trend: 'manage inventory', icon: TrendingUp },
    { label: 'Transactions', count: stats.transactions, trend: 'track movement', icon: TrendingDown },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">Welcome to StockHub Stock Management System</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <Link key={card.label} to={card.link} className="block bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md hover:brightness-105 transition-all duration-200">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-10 h-10 ${card.bg} rounded-xl flex items-center justify-center`}>
                <card.icon className={`w-5 h-5 ${card.color}`} />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900">{card.value}</p>
            <p className="text-sm text-slate-500 mt-1">{card.label}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <PackageCheck className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-semibold text-slate-900">System Overview</h2>
          </div>
          <p className="text-sm text-slate-500">
            StockHub Ltd provides wholesale and retail product distribution services in Kigali City, Rwanda.
            This system helps manage stock movement, inventory records, and generate reports efficiently.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-4">
            {recentActivity.map((item) => (
              <div key={item.label} className="bg-slate-50 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-1">
                  <item.icon className="w-4 h-4 text-slate-400" />
                  <p className="text-sm text-slate-500">{item.label}</p>
                </div>
                <p className="text-xl font-bold text-slate-900">{item.count}</p>
                <p className="text-xs text-slate-400">{item.trend}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <ArrowLeftRight className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-semibold text-slate-900">Quick Links</h2>
          </div>
          <div className="space-y-3">
            <Link to="/products" className="block p-4 bg-indigo-50 rounded-xl hover:bg-indigo-100 transition-colors">
              <p className="font-medium text-indigo-700">Manage Products</p>
              <p className="text-sm text-indigo-500">Add and view product inventory</p>
            </Link>
            <Link to="/warehouses" className="block p-4 bg-teal-50 rounded-xl hover:bg-teal-100 transition-colors">
              <p className="font-medium text-teal-700">Manage Warehouses</p>
              <p className="text-sm text-teal-500">View warehouse locations</p>
            </Link>
            <Link to="/transactions" className="block p-4 bg-orange-50 rounded-xl hover:bg-orange-100 transition-colors">
              <p className="font-medium text-orange-700">Record Transactions</p>
              <p className="text-sm text-orange-500">Track stock in and stock out</p>
            </Link>
            <Link to="/reports" className="block p-4 bg-indigo-50 rounded-xl hover:bg-indigo-100 transition-colors">
              <p className="font-medium text-indigo-700">View Reports</p>
              <p className="text-sm text-indigo-500">Generate daily, weekly, monthly reports</p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
