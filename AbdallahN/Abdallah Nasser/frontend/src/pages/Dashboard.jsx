import { useEffect, useState } from 'react'
import { api, getCurrentUser } from '../api'

function Dashboard() {
  const user = getCurrentUser()
  const firstName = user?.name?.split(' ')[0] || 'there'
  const [orders, setOrders] = useState([])
  const [cart, setCart] = useState({ count: 0, total: 0 })
  const [message, setMessage] = useState('')

  useEffect(() => {
    const loadDashboard = async () => {
      if (!user?.id) return
      const [ordersRes, cartRes] = await Promise.all([
        api.get(`/orders/${user.id}`),
        api.get(`/cart/${user.id}`),
      ])

      if (ordersRes.data.success) setOrders(ordersRes.data.orders)
      if (cartRes.data.success) setCart({ count: cartRes.data.count, total: cartRes.data.total })
    }

    loadDashboard().catch(() => setMessage('Error loading dashboard from the server'))
  }, [user?.id])

  return (
    <div className="dashboard-page">
      <div className="user-page-header">
        <div>
          <span className="premium-badge premium-badge-teal">User dashboard</span>
          <h1>Welcome back, {firstName}.</h1>
          <p>Track your ByteStore activity, account details, and order status from one clean workspace.</p>
        </div>
      </div>

      {message && <div className="profile-message mb-3">{message}</div>}

      <div className="dashboard-metrics">
        <article>
          <span className="metric-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" focusable="false">
              <path d="M7 3h10a2 2 0 0 1 2 2v16l-3-1.5L13 21l-3-1.5L7 21l-2-1V5a2 2 0 0 1 2-2Z" />
              <path d="M9 8h6M9 12h6M9 16h4" />
            </svg>
          </span>
          <span>Orders</span>
          <strong>{orders.length}</strong>
          <p>{orders.length ? 'Saved in your order history' : 'No active orders yet'}</p>
        </article>
        <article>
          <span className="metric-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" focusable="false">
              <path d="M6 6h15l-2 8H8L6 6Z" />
              <path d="M6 6 5 3H2M9 19h.01M17 19h.01" />
            </svg>
          </span>
          <span>Cart items</span>
          <strong>{cart.count}</strong>
          <p>${Number(cart.total || 0).toFixed(2)} current cart total</p>
        </article>
        <article>
          <span className="metric-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" focusable="false">
              <path d="M12 3 19 6v5c0 4.4-2.8 8.4-7 10-4.2-1.6-7-5.6-7-10V6l7-3Z" />
              <path d="m9 12 2 2 4-5" />
            </svg>
          </span>
          <span>Warranty</span>
          <strong>Ready</strong>
          <p>Your account is ready for warranty requests</p>
        </article>
      </div>

      <div className="dashboard-grid">
        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <h2>Recent activity</h2>
          </div>
          {orders.length === 0 ? (
            <div className="empty-state">
              <strong>No recent activity</strong>
              <p>Your future orders, product updates, and support requests will appear here.</p>
            </div>
          ) : (
            <ul className="dashboard-action-list">
              {orders.slice(0, 3).map((order) => (
                <li key={order.id}>Order #{order.id} - ${order.total.toFixed(2)} - {order.status}</li>
              ))}
            </ul>
          )}
        </section>

        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <h2>Recommended next steps</h2>
          </div>
          <ul className="dashboard-action-list">
            <li>Complete your profile information.</li>
            <li>Save products to your backend wishlist.</li>
            <li>Checkout with cash on delivery when your cart is ready.</li>
          </ul>
        </section>
      </div>
    </div>
  )
}

export default Dashboard
