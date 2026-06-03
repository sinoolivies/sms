import API from './axios'

export const getStockReport = (params) => API.get('/reports', { params })
