import apiClient from '../api'
import type { User } from '../api'

const TOKEN_KEY = 'tonytor_admin_token'
const REFRESH_TOKEN_KEY = 'tonytor_admin_refresh_token'
const USER_KEY = 'tonytor_admin_user'


export function clearAuthStorage() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(REFRESH_TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}
export async function getUsersApi(): Promise<User[]> {
  const res = await apiClient.get('/users')
  return res.data?.data?.data || []
}

export async function createUserApi(userData: {
  username: string
  email: string
  password?: string
  phone?: string
}): Promise<User> {
  const res = await apiClient.post('/users', userData)
  return res.data?.data
}


export async function deleteUserApi(id: string): Promise<void> {
  await apiClient.delete(`/users/${id}`)
}
