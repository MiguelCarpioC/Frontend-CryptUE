export interface Course {
  id: number
  title: string
  description: string
  content: string[]
  duration_minutes: number
  level: 'beginner' | 'intermediate' | 'advanced'
  required_role: 'novice' | 'enthusiast' | 'expert'
  category: string
  order: number
}