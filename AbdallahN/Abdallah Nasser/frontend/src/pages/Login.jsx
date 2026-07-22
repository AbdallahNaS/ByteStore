import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { api, setCurrentUser } from '../api'

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  const handleLogin = async (e) => {
    e.preventDefault()
    try {
      const res = await api.post('/login', {
        email,
        password
      })
      if (res.data.success) {
        const user = res.data.user || { email }
        const requestedPath = location.state?.from
        setCurrentUser(user)
        setMessage('Login successful! Welcome back.')
        navigate(user.role === 'admin' ? '/admin/dashboard' : requestedPath || '/dashboard')
      } else {
        setMessage(res.data.message || 'Login failed')
      }
    } catch (error) {
      setMessage(error.response?.data?.message || 'Error connecting to the server')
    }
  }

  return (
    <main className="auth-page">
      <div className="container">
        <div className="auth-shell">
          <section className="auth-media auth-media-login">
            <span className="premium-badge premium-badge-teal">Welcome back</span>
            <h1>Sign in and continue your ByteStore setup.</h1>
            <p>Access your account, follow up on orders, and get support for your devices.</p>
          </section>

          <section className="auth-form-panel">
            <span className="premium-badge premium-badge-indigo mb-3">Member login</span>
            <h2 className="mb-2">Login to your account</h2>
            <p className="auth-subtitle mb-4">Use the email and password you registered with.</p>
            {message && <div className="alert alert-info">{message}</div>}
            <form onSubmit={handleLogin}>
              <div className="mb-3">
                <label className="form-label">Email address</label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="mb-4">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-premium w-100">Sign In</button>
              <div className="auth-switch text-center mt-4">
                <span>New to ByteStore? </span>
                <Link to="/signup">Create an account</Link>
              </div>
            </form>
          </section>
        </div>
      </div>
    </main>
  )
}

export default Login
