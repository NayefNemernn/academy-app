import axios from 'axios'

const saApi = axios.create({ baseURL: '/api' })

saApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('sa_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  // Hidden header required by backend — prevents accidental discovery
  config.headers['x-request-type'] = 'internal'
  return config
})

saApi.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('sa_token')
      window.location.href = '/sa-login'
    }
    return Promise.reject(err)
  }
)

export default saApi
