export type UserRole = 'admin' | 'novice' | 'enthusiast' | 'expert'
export type UserLevel = 'beginner' | 'intermediate' | 'advanced'

export interface User {
  id: number
  username: string
  email: string
  password?: string
  role: UserRole
  level: UserLevel
  created_at: string
  name?: string
  avatar?: string
  bio?: string
}