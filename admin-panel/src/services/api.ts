import type {
  AdminCategory,
  LoginResponse,
  Report,
  ReportComment,
  ReportFilters,
  ReportStatus,
  StatsResponse,
  User,
} from '../types'

const TOKEN_KEY = 'qalafix_token'

export function getToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY)
}

export function saveToken(token: string): void {
  sessionStorage.setItem(TOKEN_KEY, token)
}

export function clearToken(): void {
  sessionStorage.removeItem(TOKEN_KEY)
}

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

function authHeaders(): Headers {
  const headers = new Headers()
  const token = getToken()
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }
  return headers
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = authHeaders()
  headers.set('Accept', 'application/json')
  if (options.body) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`/api/v1${path}`, { ...options, headers })
  if (!response.ok) {
    throw new ApiError(response.status, `HTTP ${response.status}`)
  }
  return (await response.json()) as T
}

async function fetchPhoto(id: number): Promise<Blob> {
  const response = await fetch(`/api/v1/reports/${id}/photo`, { headers: authHeaders() })
  if (!response.ok) {
    throw new ApiError(response.status, `HTTP ${response.status}`)
  }
  return response.blob()
}

export const api = {
  login: (email: string, password: string) =>
    request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  me: () => request<User>('/me'),

  adminCategories: () => request<AdminCategory[]>('/admin/categories'),

  reports: (filters: ReportFilters) => {
    const params = new URLSearchParams()
    if (filters.categoryId) params.set('categoryId', filters.categoryId)
    if (filters.status) params.set('status', filters.status)
    if (filters.from) params.set('from', filters.from)
    if (filters.to) params.set('to', filters.to)
    const query = params.toString()
    return request<Report[]>(query ? `/reports?${query}` : '/reports')
  },

  report: (id: number) => request<Report>(`/reports/${id}`),

  comments: (id: number) => request<ReportComment[]>(`/reports/${id}/comments`),

  changeStatus: (id: number, status: ReportStatus) =>
    request<Report>(`/admin/reports/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  addComment: (id: number, text: string, internal: boolean) =>
    request<ReportComment>(`/reports/${id}/comments`, {
      method: 'POST',
      body: JSON.stringify({ text, internal }),
    }),

  stats: () => request<StatsResponse>('/admin/stats'),

  createCategory: (name: string) =>
    request<AdminCategory>('/admin/categories', {
      method: 'POST',
      body: JSON.stringify({ name }),
    }),

  updateCategory: (id: number, changes: { name?: string; active?: boolean }) =>
    request<AdminCategory>(`/admin/categories/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(changes),
    }),

  photo: fetchPhoto,
}
