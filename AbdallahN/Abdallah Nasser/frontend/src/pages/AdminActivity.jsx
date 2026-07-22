import { useEffect, useState } from 'react'
import { api } from '../api'

function AdminActivity() {
  const [customers, setCustomers] = useState([])
  const [activity, setActivity] = useState([])
  const [filters, setFilters] = useState({ search: '', customerId: '', type: '' })
  const [message, setMessage] = useState('')

  useEffect(() => {
    const loadActivity = async () => {
      const res = await api.get('/admin/user-activity-summary', { params: filters })
      if (res.data.success) {
        setCustomers(res.data.customers)
        setActivity(res.data.activity)
      }
    }

    loadActivity().catch(() => setMessage('Error loading user activity from the server'))
  }, [filters])

  return (
    <div className="admin-activity-page">
      <div className="user-page-header">
        <div>
          <span className="premium-badge premium-badge-amber">User activity</span>
          <h1>Customer activity.</h1>
          <p>Review orders, reviews, tickets, and wishlist actions from the database.</p>
        </div>
      </div>

      {message && <div className="profile-message mb-3">{message}</div>}

      <section className="product-filter-panel admin-filter-panel">
        <div className="filter-field filter-search">
          <label>Search customer</label>
          <input value={filters.search} onChange={(e) => setFilters((current) => ({ ...current, search: e.target.value }))} placeholder="Name or email" />
        </div>
        <div className="filter-field">
          <label>Customer ID</label>
          <input value={filters.customerId} onChange={(e) => setFilters((current) => ({ ...current, customerId: e.target.value }))} placeholder="All customers" />
        </div>
        <div className="filter-field">
          <label>Activity type</label>
          <select value={filters.type} onChange={(e) => setFilters((current) => ({ ...current, type: e.target.value }))}>
            <option value="">All</option>
            <option>Order</option>
            <option>Review</option>
            <option>Ticket</option>
            <option>Wishlist</option>
          </select>
        </div>
      </section>

      <section className="dashboard-panel analysis-panel">
        <div className="dashboard-panel-heading">
          <h2>User activity summary</h2>
          <span>{customers.length} customers</span>
        </div>
        <div className="analysis-table-wrap">
          <table className="admin-table activity-summary-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Orders</th>
                <th>Spent</th>
                <th>Reviews</th>
                <th>Wishlist</th>
                <th>Tickets</th>
                <th>Last activity</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr key={customer.id}>
                  <td>
                    <button type="button" className="activity-customer-btn" onClick={() => setFilters((current) => ({ ...current, customerId: String(customer.id) }))}>
                      <strong>{customer.name}</strong>
                      <span>{customer.email}</span>
                    </button>
                  </td>
                  <td>{customer.orders}</td>
                  <td>${Number(customer.totalSpent || 0).toFixed(2)}</td>
                  <td>{customer.reviews}</td>
                  <td>{customer.wishlistItems}</td>
                  <td>{customer.tickets}</td>
                  <td>{customer.lastActivity ? new Date(customer.lastActivity).toLocaleDateString() : 'No activity'}</td>
                </tr>
              ))}
              {customers.length === 0 && (
                <tr><td colSpan="7">No customers found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <h2>Activity log</h2>
          <span>{activity.length} records</span>
        </div>
        {activity.length === 0 ? (
          <div className="empty-state"><strong>No activity found</strong><p>Try changing the filters.</p></div>
        ) : (
          <ul className="dashboard-action-list">
            {activity.map((item, index) => (
              <li key={`${item.Type}-${item.ActivityDate}-${index}`}>
                <strong>{item.Type}</strong> - #{item.CustomerID} {item.CustomerName} - {item.Description}
                <span>{item.ActivityDate ? new Date(item.ActivityDate).toLocaleString() : ''}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export default AdminActivity
