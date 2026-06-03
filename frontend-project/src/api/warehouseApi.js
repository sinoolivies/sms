import API from './axios'

export const getWarehouses = (params) => API.get('/warehouses', { params })
export const getWarehouseByCode = (code) => API.get(`/warehouses/${code}`)
export const createWarehouse = (data) => API.post('/warehouses', data)
export const getAllWarehouses = () => API.get('/warehouses/all')
