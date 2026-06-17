import api from 'axios'

export const adminListCategoriesAPI = () => api.get('/admin/category')
export const adminCreateCategoryAPI = data => api.post('/admin/category', data)
export const adminUpdateCategoryAPI = (id, d) => api.put('/admin/category'+ id, d)
export const adminDeleteCategoryAPI = id => api.delete('/admin/category' +id)