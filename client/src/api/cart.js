import api from 'axios'

export const gerCartAPI = () => api.get('/user/cart')
export const saveCartAPI = data => api.post('user/cart', data)
export const emptyCartAPI = () => api.delete('/user/cart')