import api from 'axios'

export const getProfileAPI = () => api.get('/user/profile')
export const updateProfileAPI = data => api.put('/user/profile', data)
export const adminListProfileAPI = () => api.get('/admin/user')
export const adminUserStatusAPI = (id, d) => api.put('/admin/user/'+ id +'/status', d)
export const adminUserRoleAPI = (id, d) => api.put('/admin/user/' + id +'/role', d)