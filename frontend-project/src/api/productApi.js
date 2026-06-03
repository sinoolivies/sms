import API from './axios'

export const getProducts = (params) => API.get('/products', { params })
export const getProductByCode = (code) => API.get(`/products/${code}`)
export const createProduct = (data) => API.post('/products', data)
export const getAllProducts = () => API.get('/products/all')
