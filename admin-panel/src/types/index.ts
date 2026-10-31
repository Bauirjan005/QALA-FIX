export type Role = 'RESIDENT' | 'ADMIN'

export interface User {
  id: number
  email: string
  fullName: string | null
  role: Role
}

export interface LoginResponse {
  token: string
}