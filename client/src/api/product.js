import api from './axios'

export const getCategoriesAPI = () => api.get('/categories')
export const getProductsAPI = params => api.get('/products', { params })
export const getProductAPI = slug => api.get('/product/' + slug)
export const searchProductsAPI = data => api.post('/product/search', data)

//POST /productss/search

export const adminListProductsAPI = params => api.get('/admin/products', { params })
export const adminCreateProductAPI = data => api.post('/admin/product', data)
export const adminUpdateProductAPI = (id, d) => api.put('/admin/product' + id, d)
export const adminDeleteProductAPI = id => api.delete('/admin/product/'+ id)