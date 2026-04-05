import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('academy_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      const hadToken = !!localStorage.getItem('academy_token')
      localStorage.removeItem('academy_token')
      localStorage.removeItem('academy_admin')
      // If they had a valid token but got 401, their account was suspended
      if (hadToken && !window.location.pathname.includes('/login')) {
        window.location.href = '/suspended'
      } else {
        window.location.href = '/login'
      }
    }
    return Promise.reject(err)
  }
)

export default api
