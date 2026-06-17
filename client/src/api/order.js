import api from 'axios'

export const createOrderAPI = data => api.post('/user/order', data)
export const getUserOrdersAPI = () => api.get('/user/order')
export const adminListOrdersAPI = params => api.get('/admin/orders', { params })
export const getDashboardAPI = () => api.get('/admin/dashboard')