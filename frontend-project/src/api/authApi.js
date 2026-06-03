import API from './axios'

export const login = (data) => API.post('/auth/login', data)
export const register = (data) => API.post('/auth/register', data)
export const forgotPassword = (data) => API.post('/auth/forgot-password', data)
