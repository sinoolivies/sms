import { createContext, useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { login as loginApi, register as registerApi, forgotPassword as forgotPasswordApi } from '../api/authApi'

const AuthContext = createContext()

export const useAuth = () => useContext(AuthContext)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const stored = localStorage.getItem('smsUser')
    if (stored) {
      try {
        setUser(JSON.parse(stored))
      } catch {
        localStorage.removeItem('smsUser')
      }
    }
    setLoading(false)
  }, [])

  const login = async (credentials) => {
    const res = await loginApi(credentials)
    const userData = res.data.data
    localStorage.setItem('smsUser', JSON.stringify(userData))
    setUser(userData)
    toast.success('Login successful')
    navigate('/dashboard')
    return res.data
  }

  const register = async (data) => {
    const res = await registerApi(data)
    toast.success('Registration successful! Please login.')
    navigate('/login')
    return res.data
  }

  const forgotPassword = async (data) => {
    const res = await forgotPasswordApi(data)
    toast.success('Password updated successfully')
    navigate('/login')
    return res.data
  }

  const logout = () => {
    localStorage.removeItem('smsUser')
    setUser(null)
    navigate('/login')
    toast.success('Logged out successfully')
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, forgotPassword, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
