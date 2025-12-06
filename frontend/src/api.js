import axios from 'axios'

const DEFAULT_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api'
const FALLBACK_BASE = (import.meta.env.VITE_API_FALLBACK || 'http://localhost:5001/api')

const api = axios.create({ baseURL: DEFAULT_BASE })

// Retry requests once against a fallback base if the default fails (network error or 403)
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const config = error.config || {}
    // only retry once
    if (config.__retried) return Promise.reject(error)

    const status = error.response && error.response.status
    const shouldRetry = !error.response || status === 403 || status === 502 || status === 503
    if (!shouldRetry) return Promise.reject(error)

    // switch to fallback base and retry
    config.__retried = true
    config.baseURL = FALLBACK_BASE
    try {
      return api.request(config)
    } catch (err) {
      return Promise.reject(err)
    }
  }
)

export default api
