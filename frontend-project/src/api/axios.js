import axios from 'axios'
import toast from 'react-hot-toast'

const API = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

API.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('smsUser'))
  if (user?.token) {
    config.headers.Authorization = `Bearer ${user.token}`
  }
  return config
})

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('smsUser')
      window.location.href = '/login'
    }
    const msg = error.response?.data?.message || error.response?.data?.errors?.[0]?.msg || 'Something went wrong'
    toast.error(msg)
    return Promise.reject(error)
  }
)

export default API
