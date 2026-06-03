import { useState, useEffect } from 'react'
import { Menu, PackageCheck } from 'lucide-react'

export default function Header({ onMenuToggle }) {
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
      <div className="flex items-center justify-between px-3 sm:px-4 lg:px-6 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onMenuToggle}
            className="lg:hidden p-2 -ml-1 rounded-lg hover:bg-slate-100 transition-colors shrink-0"
            aria-label="Toggle menu"
          >
            <Menu className="w-5 h-5 text-slate-600" />
          </button>
          <div className="flex items-center gap-2 min-w-0">
            <PackageCheck className="w-6 h-6 text-indigo-600 hidden sm:block shrink-0" />
            <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">Stock Management System</h1>
          </div>
        </div>
        <div className="text-right shrink-0 ml-2">
          <p className="text-xs sm:text-sm font-medium text-slate-700 hidden sm:block">{formatDate(currentTime)}</p>
          <p className="text-xs text-slate-400">{formatTime(currentTime)}</p>
        </div>
      </div>
    </header>
  )
}
