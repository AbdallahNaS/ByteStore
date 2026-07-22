import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { clearCurrentUser, getCurrentUser } from '../api'

function AdminLayout() {
  const navigate = useNavigate()
  const admin = getCurrentUser()

  const handleLogout = () => {
    clearCurrentUser()
    navigate('/login')
  }

  if (admin?.role !== 'admin') {
    return <Navigate to="/login" replace />
  }

  return (
    <main className="user-page admin-page">
      <div className="container">
        <div className="user-shell">
          <aside className="user-sidebar">
            <div className="user-sidebar-profile">
              <div className="user-avatar">A</div>
              <div>
                <strong>{admin.name || 'Admin'}</strong>
                <span>{admin.email}</span>
              </div>
            </div>

            <nav className="user-sidebar-nav" aria-label="Admin navigation">
              <NavLink to="/admin/dashboard" className="user-nav-link"><span className="user-nav-icon">D</span>Dashboard</NavLink>
              <NavLink to="/admin/analysis" className="user-nav-link"><span className="user-nav-icon">N</span>Analysis</NavLink>
              <NavLink to="/admin/users" className="user-nav-link"><span className="user-nav-icon">U</span>User Management</NavLink>
              <NavLink to="/admin/products" className="user-nav-link"><span className="user-nav-icon">P</span>Product Management</NavLink>
              <NavLink to="/admin/reviews" className="user-nav-link"><span className="user-nav-icon">R</span>Review Management</NavLink>
              <NavLink to="/admin/tickets" className="user-nav-link"><span className="user-nav-icon">T</span>Ticket Management</NavLink>
              <NavLink to="/admin/activity" className="user-nav-link"><span className="user-nav-icon">A</span>User Activity</NavLink>
              <button type="button" className="user-nav-link user-logout-link" onClick={handleLogout}>
                <span className="user-nav-icon">L</span>Logout
              </button>
            </nav>
          </aside>

          <section className="user-content">
            <Outlet />
          </section>
        </div>
      </div>
    </main>
  )
}

export default AdminLayout
