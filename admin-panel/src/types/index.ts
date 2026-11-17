export type Role = 'RESIDENT' | 'ADMIN'

export type ReportStatus = 'NEW' | 'IN_REVIEW' | 'IN_PROGRESS' | 'RESOLVED' | 'REJECTED'

export const REPORT_STATUSES: ReportStatus[] = [
  'NEW',
  'IN_REVIEW',
  'IN_PROGRESS',
  'RESOLVED',
  'REJECTED',
]

export const STATUS_LABELS: Record<ReportStatus, string> = {
  NEW: 'Новое',
  IN_REVIEW: 'Рассматривается',
  IN_PROGRESS: 'Выполняется',
  RESOLVED: 'Решено',
  REJECTED: 'Отклонено',
}

export interface User {
  id: number
  email: string
  fullName: string | null
  role: Role
}

export interface LoginResponse {
  token: string
}

export interface AdminCategory {
  id: number
  name: string
  active: boolean
}

export interface Report {
  id: number
  title: string
  description: string
  categoryId: number
  categoryName: string
  authorName: string | null
  latitude: number
  longitude: number
  status: ReportStatus
  createdAt: string
  votes: number
  hasPhoto: boolean
}

export interface ReportComment {
  id: number
  authorName: string | null
  authorRole: Role
  text: string
  internal: boolean
  createdAt: string
}

export interface ReportFilters {
  categoryId?: string
  status?: string
  from?: string
  to?: string
}

export interface StatsResponse {
  total: number
  resolved: number
  resolvedPercent: number
  byStatus: Record<ReportStatus, number>
  byCategory: Record<string, number>
}