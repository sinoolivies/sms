import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PackageCheck, Eye, EyeOff, Loader2, ArrowLeft } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { validateUsername, validatePassword, validateConfirmPassword } from '../utils/validation'

export default function ForgotPassword() {
  const { forgotPassword } = useAuth()
  const [step, setStep] = useState('username')
  const [form, setForm] = useState({ username: '', newPassword: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const handleBlur = (e) => {
    const { name, value } = e.target
    let err = ''
    if (name === 'username') err = validateUsername(value)
    if (name === 'newPassword') err = validatePassword(value)
    if (name === 'confirmPassword') err = validateConfirmPassword(form.newPassword, value)
    setErrors((prev) => ({ ...prev, [name]: err }))
  }

  const handleCheckUsername = (e) => {
    e.preventDefault()
    const err = validateUsername(form.username)
    if (err) return setErrors({ username: err })
    setStep('reset')
    setErrors({})
  }

  const validateReset = () => {
    const errs = {
      newPassword: validatePassword(form.newPassword),
      confirmPassword: validateConfirmPassword(form.newPassword, form.confirmPassword),
    }
    setErrors(errs)
    return !Object.values(errs).some(Boolean)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateReset()) return
    setSubmitting(true)
    try {
      await forgotPassword(form)
    } catch {
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center mb-4">
            <PackageCheck className="w-8 h-8 text-indigo-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Reset Password</h1>
          <p className="text-sm text-slate-500 mt-1">
            {step === 'username' ? 'Enter your username to continue' : 'Create a new password'}
          </p>
        </div>

        {step === 'username' ? (
          <form onSubmit={handleCheckUsername} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Username</label>
              <input
                type="text" name="username" value={form.username} onChange={handleChange} onBlur={handleBlur}
                className={`w-full px-4 py-2.5 rounded-xl border ${errors.username ? 'border-red-400' : 'border-slate-200'} focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm`}
                placeholder="Enter your username"
              />
              {errors.username && <p className="text-xs text-red-600 mt-1">{errors.username}</p>}
            </div>
            <button type="submit" className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-colors">
              Continue
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">New Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'} name="newPassword" value={form.newPassword} onChange={handleChange} onBlur={handleBlur}
                  className={`w-full px-4 py-2.5 rounded-xl border ${errors.newPassword ? 'border-red-400' : 'border-slate-200'} focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm pr-10`}
                  placeholder="Enter new password"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.newPassword && <p className="text-xs text-red-600 mt-1">{errors.newPassword}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Confirm New Password</label>
              <div className="relative">
                <input
                  type={showConfirm ? 'text' : 'password'} name="confirmPassword" value={form.confirmPassword} onChange={handleChange} onBlur={handleBlur}
                  className={`w-full px-4 py-2.5 rounded-xl border ${errors.confirmPassword ? 'border-red-400' : 'border-slate-200'} focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm pr-10`}
                  placeholder="Confirm new password"
                />
                <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.confirmPassword && <p className="text-xs text-red-600 mt-1">{errors.confirmPassword}</p>}
            </div>

            <button type="submit" disabled={submitting} className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-60">
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {submitting ? 'Resetting...' : 'Reset Password'}
            </button>

            <button type="button" onClick={() => setStep('username')} className="w-full flex items-center justify-center gap-2 text-sm text-slate-500 hover:text-slate-700 py-2">
              <ArrowLeft className="w-4 h-4" /> Back to username
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-slate-500">
          Remember your password?{' '}
          <Link to="/login" className="text-indigo-600 hover:text-indigo-700 font-medium">Sign In</Link>
        </p>
      </div>
    </div>
  )
}
