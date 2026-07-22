import { Link, NavLink } from 'react-router-dom'

function Navbar() {
  return (
    <nav className="navbar navbar-expand-lg site-navbar sticky-top">
      <div className="container">
        <Link className="navbar-brand site-brand" to="/">
          <span className="brand-mark">B</span>
          <span><span className="text-gradient">Byte</span>Store</span>
        </Link>

        <button className="navbar-toggler site-navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav site-nav-links mx-auto">
            <li className="nav-item">
              <NavLink className="nav-link" to="/">Home</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/about">About</NavLink>
            </li>
          </ul>

          <div className="site-nav-actions">
            <Link className="btn nav-login-btn" to="/login">Login</Link>
            <Link className="btn nav-signup-btn" to="/signup">Sign Up</Link>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
