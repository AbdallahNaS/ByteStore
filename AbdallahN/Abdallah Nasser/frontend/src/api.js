import axios from 'axios'

export const api = axios.create({
  baseURL: 'http://localhost:5000/api',
})

export const getCurrentUser = () => JSON.parse(sessionStorage.getItem('bytestoreUser') || 'null')

export const setCurrentUser = (user) => {
  sessionStorage.setItem('bytestoreUser', JSON.stringify(user))
}

export const clearCurrentUser = () => {
  sessionStorage.removeItem('bytestoreUser')
}
