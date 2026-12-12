export function saveAuth(data) {
  localStorage.setItem('sushiyang_token', data.token)
  localStorage.setItem('sushiyang_user', JSON.stringify(data.user))
}

export function getAuthUser() {
  try {
    return JSON.parse(localStorage.getItem('sushiyang_user') || 'null')
  } catch {
    return null
  }
}

export function clearAuth() {
  localStorage.removeItem('sushiyang_token')
  localStorage.removeItem('sushiyang_user')
}
