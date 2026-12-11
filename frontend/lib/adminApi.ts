const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'

async function call(path: string, opts: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('admin_token') : ''
  const res = await fetch(`${API}${path}`, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...opts.headers },
  })
  if (res.status === 401) { localStorage.removeItem('admin_token'); window.location.href = '/admin/login'; return null }
  if (res.status === 204) return null
  return res.json()
}

export const adminLogin = (u: string, p: string) =>
  call('/admin/login', { method: 'POST', body: JSON.stringify({ username: u, password: p }) })

export const getStats     = ()           => call('/admin/dashboard')
export const getOverview  = ()           => call('/admin/overview')

// ── Quotations, payments, bikes ──
export const getQuotes     = ()            => call('/quotations')
export const createQuote   = (d: any)      => call('/quotations', { method: 'POST', body: JSON.stringify(d) })
export const updateQuote   = (id: any, d: any) => call(`/quotations/${id}`, { method: 'PUT', body: JSON.stringify(d) })
export const deleteQuote   = (id: any)     => call(`/quotations/${id}`, { method: 'DELETE' })
export const getPayments   = (qid?: any)   => call(`/payments${qid ? `?quotationId=${qid}` : ''}`)
export const addPayment    = (d: any)      => call('/payments', { method: 'POST', body: JSON.stringify(d) })
export const deletePayment = (id: any)     => call(`/payments/${id}`, { method: 'DELETE' })
export const getFinance    = ()            => call('/finance/summary')
export const getBikesAdmin = ()            => call('/bikes/all')
export const createBike    = (d: any)      => call('/bikes', { method: 'POST', body: JSON.stringify(d) })
export const updateBike    = (id: any, d: any) => call(`/bikes/${id}`, { method: 'PUT', body: JSON.stringify(d) })
export const deleteBike    = (id: any)     => call(`/bikes/${id}`, { method: 'DELETE' })
export const getPackages  = ()           => call('/packages')
export const createPkg    = (d: any)      => call('/packages', { method: 'POST', body: JSON.stringify(d) })
export const updatePkg    = (id: any, d: any) => call(`/packages/${id}`, { method: 'PUT', body: JSON.stringify(d) })
export const deletePkg    = (id: any)    => call(`/packages/${id}`, { method: 'DELETE' })
export const getCategories   = ()             => call('/categories')
export const updateCategory  = (id: any, d: any) => call(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(d) })

// SEO settings + blog management
export const getSettings    = ()          => call('/admin/settings')
export const updateSettings = (d: any)     => call('/admin/settings', { method: 'PUT', body: JSON.stringify(d) })
export const getBanners     = ()          => call('/banners/admin/all')
export const createBanner   = (d: any)     => call('/banners', { method: 'POST', body: JSON.stringify(d) })
export const updateBanner   = (id: any, d: any) => call(`/banners/${id}`, { method: 'PUT', body: JSON.stringify(d) })
export const deleteBanner   = (id: any)    => call(`/banners/${id}`, { method: 'DELETE' })
// ── SEO scoring engine ──
export const getSeoAudits   = ()          => call('/seo/audits')
export const runSeoAudit    = (path?: string) => call(`/seo/audit${path ? `?path=${encodeURIComponent(path)}` : ''}`, { method: 'POST' })
export const getSeoHistory  = (path?: string) => call(`/seo/history${path ? `?path=${encodeURIComponent(path)}` : ''}`)
export const getKeywords    = ()          => call('/seo/keywords')
export const saveKeyword    = (d: any)     => call('/seo/keywords', { method: 'PUT', body: JSON.stringify(d) })
export const getBacklinks   = ()          => call('/seo/backlinks')
export const addBacklink    = (d: any)     => call('/seo/backlinks', { method: 'POST', body: JSON.stringify(d) })
export const updateBacklink = (id: any, d: any) => call(`/seo/backlinks/${id}`, { method: 'PUT', body: JSON.stringify(d) })
export const deleteBacklink = (id: any)    => call(`/seo/backlinks/${id}`, { method: 'DELETE' })

export const getPages       = ()          => call('/pages')
export const updatePage     = (id: any, d: any) => call(`/pages/${id}`, { method: 'PUT', body: JSON.stringify(d) })
export const getIntegrations = ()          => call('/integrations')
export const saveIntegrations = (d: any)   => call('/integrations', { method: 'PUT', body: JSON.stringify(d) })
export const getGallery     = ()          => call('/gallery')
export const createGallery  = (d: any)     => call('/gallery', { method: 'POST', body: JSON.stringify(d) })
export const updateGallery  = (id: any, d: any) => call(`/gallery/${id}`, { method: 'PUT', body: JSON.stringify(d) })
export const deleteGallery  = (id: any)    => call(`/gallery/${id}`, { method: 'DELETE' })
export const getBlogsAdmin  = ()          => call('/blogs/admin/all')
export const createBlog     = (d: any)     => call('/blogs', { method: 'POST', body: JSON.stringify(d) })
export const updateBlog     = (id: any, d: any) => call(`/blogs/${id}`, { method: 'PUT', body: JSON.stringify(d) })
export const deleteBlog     = (id: any)    => call(`/blogs/${id}`, { method: 'DELETE' })
export const getBookings  = (s?: string) => call(`/bookings${s ? '?status='+s : ''}`)
export const updateBooking = (id: any, status: string, notes?: string) =>
  call(`/bookings/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status, notes }) })
export const deleteBooking = (id: any)  => call(`/bookings/${id}`, { method: 'DELETE' })

// ── Fixed departures & seat holds ──
export const getDeparturesAdmin   = (slug?: string) => call(`/departures${slug ? `?slug=${encodeURIComponent(slug)}` : ''}`)
export const createDepartureAdmin = (d: any)        => call('/admin/departures', { method: 'POST', body: JSON.stringify(d) })
export const updateDepartureAdmin = (id: any, d: any) => call(`/admin/departures/${id}`, { method: 'PATCH', body: JSON.stringify(d) })
export const deleteDepartureAdmin = (id: any)       => call(`/admin/departures/${id}`, { method: 'DELETE' })
export const getReservationsAdmin = ()              => call('/reservations')
export const updateReservationStatusAdmin = (id: any, status: string) =>
  call(`/reservations/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) })
export const deleteReservationAdmin = (id: any)     => call(`/reservations/${id}`, { method: 'DELETE' })

export const uploadImage = async (file: File) => {
  const token = localStorage.getItem('admin_token') || ''
  const form  = new FormData()
  form.append('file', file)
  const res = await fetch(`${API}/upload/image`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form })
  return res.json()
}
export const isLoggedIn = () => typeof window !== 'undefined' && !!localStorage.getItem('admin_token')
export const saveToken  = (t: string) => localStorage.setItem('admin_token', t)
export const logout     = () => { localStorage.removeItem('admin_token'); window.location.href = '/admin/login' }
