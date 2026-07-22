import { useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'

function Signup() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [message, setMessage] = useState('')

  const handleSignup = async (e) => {
    e.preventDefault()
    try {
      const res = await axios.post('http://localhost:5000/api/signup', {
        name,
        email,
        password,
        phoneNumber
      })
      if (res.data.success) {
        setMessage('Account created successfully! You can now log in.')
      } else {
        setMessage(res.data.message || 'Signup failed')
      }
    } catch {
      setMessage('Error connecting to the server')
    }
  }

  return (
    <main className="auth-page">
      <div className="container">
        <div className="auth-shell auth-shell-reverse">
          <section className="auth-media auth-media-signup">
            <span className="premium-badge premium-badge-amber">Join ByteStore</span>
            <h1>Create your account for faster tech shopping.</h1>
            <p>Save your contact details, request build advice, and get smoother support after every purchase.</p>
          </section>

          <section className="auth-form-panel">
            <span className="premium-badge premium-badge-indigo mb-3">Account setup</span>
            <h2 className="mb-2">Create an account</h2>
            <p className="auth-subtitle mb-4">Fill in your details so our team can reach you quickly.</p>
            {message && <div className="alert alert-info">{message}</div>}
            <form onSubmit={handleSignup}>
              <div className="mb-3">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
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
              <div className="mb-3">
                <label className="form-label">Phone Number</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter your phone number"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  required
                />
              </div>
              <div className="mb-4">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="Create a strong password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-premium w-100">Sign Up</button>

              <div className="auth-switch text-center mt-4">
                <span>Already have an account? </span>
                <Link to="/login">Log in here</Link>
              </div>
            </form>
          </section>
        </div>
      </div>
    </main>
  )
}

export default Signup
