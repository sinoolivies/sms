import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Package, Warehouse, ArrowLeftRight, FileBarChart, LogOut,
  ChevronLeft, ChevronRight, User, PackageCheck, X
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/products', label: 'Products', icon: Package },
  { to: '/warehouses', label: 'Warehouses', icon: Warehouse },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/reports', label: 'Reports', icon: FileBarChart },
]

export default function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose }) {
  const { user, logout } = useAuth()
  const location = useLocation()

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white">
      <div className="flex items-center justify-between px-4 py-5 border-b border-slate-200">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <PackageCheck className="w-7 h-7 text-indigo-600" />
            <span className="font-bold text-lg text-slate-900">StockHub</span>
          </div>
        )}
        {collapsed && <PackageCheck className="w-7 h-7 text-indigo-600 mx-auto" />}
        <button onClick={onMobileClose} className="lg:hidden p-1 rounded-lg hover:bg-slate-100">
          <X className="w-5 h-5 text-slate-400" />
        </button>
      </div>

      <nav className="flex-1 py-4 space-y-1 px-2 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.to
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onMobileClose}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
                ${isActive
                  ? 'bg-indigo-50 text-indigo-600 border-r-2 border-indigo-600'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                }`}
              title={collapsed ? item.label : ''}
            >
              <item.icon className="w-5 h-5 min-w-[20px]" />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          )
        })}
      </nav>

      <div className="border-t border-slate-200 px-4 py-3">
        {!collapsed && user && (
          <div className="flex items-center gap-3 mb-3 pb-3 border-b border-slate-100">
            <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
              <User className="w-5 h-5 text-indigo-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-900 truncate">{user.username}</p>
              <p className="text-xs text-slate-400 truncate">{user.email}</p>
            </div>
          </div>
        )}
        <button
          onClick={logout}
          className="flex items-center gap-3 w-full px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          title={collapsed ? 'Logout' : ''}
        >
          <LogOut className="w-5 h-5 min-w-[20px]" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>

      <button
        onClick={onToggle}
        className="absolute -right-3 top-20 w-6 h-6 bg-white border border-slate-200 rounded-full flex items-center justify-center shadow-sm hover:bg-slate-50 z-10 hidden lg:flex"
      >
        {collapsed ? <ChevronRight className="w-3.5 h-3.5 text-slate-400" /> : <ChevronLeft className="w-3.5 h-3.5 text-slate-400" />}
      </button>
    </div>
  )

  return (
    <>
      <aside className={`hidden lg:flex flex-col fixed left-0 top-0 h-full bg-white border-r border-slate-200 transition-all duration-300 z-40
        ${collapsed ? 'w-[72px]' : 'w-64'}`}
      >
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-black/30" onClick={onMobileClose} />
          <aside className="fixed left-0 top-0 h-full w-64 bg-white shadow-xl z-50 animate-fadeIn">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  )
}
