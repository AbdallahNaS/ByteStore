import { Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { clearCurrentUser, getCurrentUser } from '../api'

function UserLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const storedUser = getCurrentUser()
  const userName = storedUser?.name || 'ByteStore User'
  const userEmail = storedUser?.email || 'user@bytestore.com'

  const handleLogout = () => {
    clearCurrentUser()
    navigate('/login')
  }

  if (!storedUser) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (storedUser.role !== 'user') {
    return <Navigate to="/admin/dashboard" replace />
  }

  return (
    <main className="user-page">
      <div className="customer-shell">
        <header className="customer-topbar">
          <div className="user-sidebar-profile customer-topbar-profile">
            <div className="user-avatar">{userName.charAt(0).toUpperCase()}</div>
            <div>
              <strong>{userName}</strong>
              <span>{userEmail}</span>
            </div>
          </div>

          <nav className="customer-topnav" aria-label="User navigation">
            <NavLink to="/dashboard" className="user-nav-link customer-dashboard-btn">
              <span className="user-nav-icon">D</span>
              Dashboard
            </NavLink>
            <NavLink to="/products" className="user-nav-link">
              <span className="user-nav-icon">S</span>
              Products
            </NavLink>
            <NavLink to="/wishlist" className="user-nav-link">
              <span className="user-nav-icon">W</span>
              Wishlist
            </NavLink>
            <NavLink to="/orders" className="user-nav-link">
              <span className="user-nav-icon">O</span>
              Orders
            </NavLink>
            <NavLink to="/addresses" className="user-nav-link">
              <span className="user-nav-icon">A</span>
              Addresses
            </NavLink>
            <NavLink to="/support" className="user-nav-link">
              <span className="user-nav-icon">T</span>
              Support
            </NavLink>
            <NavLink to="/profile" className="user-nav-link">
              <span className="user-nav-icon">P</span>
              Profile
            </NavLink>
            <button type="button" className="user-nav-link user-logout-link" onClick={handleLogout}>
              <span className="user-nav-icon">L</span>
              Logout
            </button>
          </nav>
        </header>

        <div className="container-fluid customer-content-fluid">
          <section className="user-content">
            <Outlet />
          </section>
        </div>
      </div>
    </main>
  )
}

export default UserLayout
