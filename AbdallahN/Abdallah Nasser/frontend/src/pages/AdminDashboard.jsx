import { useEffect, useState } from 'react'
import { api } from '../api'

function AdminDashboard() {
  const [counts, setCounts] = useState({ users: 0, products: 0, reviews: 0, tickets: 0, orders: 0 })
  const [activity, setActivity] = useState([])
  const [message, setMessage] = useState('')

  useEffect(() => {
    const loadDashboard = async () => {
      const res = await api.get('/admin/dashboard')
      if (res.data.success) {
        setCounts(res.data.counts)
        setActivity(res.data.activity)
      }
    }

    loadDashboard().catch(() => setMessage('Error loading admin dashboard from the server'))
  }, [])

  return (
    <div>
      <div className="user-page-header">
        <div>
          <span className="premium-badge premium-badge-indigo">Admin dashboard</span>
          <h1>ByteStore control center.</h1>
          <p>Monitor users, catalog health, reviews, tickets, and recent database activity.</p>
        </div>
      </div>

      {message && <div className="profile-message mb-3">{message}</div>}

      <div className="dashboard-metrics">
        <article><span>Users</span><strong>{counts.users}</strong><p>Registered customers</p></article>
        <article><span>Products</span><strong>{counts.products}</strong><p>Catalog items</p></article>
        <article><span>Reviews</span><strong>{counts.reviews}</strong><p>Customer feedback</p></article>
        <article><span>Tickets</span><strong>{counts.tickets}</strong><p>Support requests</p></article>
        <article><span>Orders</span><strong>{counts.orders}</strong><p>Placed orders</p></article>
      </div>

      <section className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <h2>Recent activity</h2>
          <span>Live database</span>
        </div>
        {activity.length === 0 ? (
          <div className="empty-state"><strong>No activity yet</strong><p>User actions will appear here.</p></div>
        ) : (
          <ul className="dashboard-action-list">
            {activity.map((item, index) => (
              <li key={`${item.Type}-${item.ActivityDate}-${index}`}>
                <strong>{item.Type}</strong> - {item.CustomerName || 'Unknown user'} - {item.Description}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export default AdminDashboard
