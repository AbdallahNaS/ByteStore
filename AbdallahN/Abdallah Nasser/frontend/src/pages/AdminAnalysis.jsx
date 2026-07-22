import { useEffect, useMemo, useState } from 'react'
import { api } from '../api'

const money = (value) => `$${Number(value || 0).toFixed(2)}`

function BarList({ items, labelKey, valueKey, formatValue = (value) => value }) {
  const maxValue = Math.max(...items.map((item) => Number(item[valueKey] || 0)), 1)

  return (
    <div className="analysis-bars">
      {items.length === 0 ? (
        <div className="empty-state"><strong>No data yet</strong><p>Data will appear after customers interact with the store.</p></div>
      ) : (
        items.map((item) => {
          const value = Number(item[valueKey] || 0)
          return (
            <div className="analysis-bar-row" key={item[labelKey]}>
              <div className="analysis-bar-label">
                <span>{item[labelKey]}</span>
                <strong>{formatValue(value)}</strong>
              </div>
              <div className="analysis-bar-track">
                <span style={{ width: `${Math.max((value / maxValue) * 100, 4)}%` }} />
              </div>
            </div>
          )
        })
      )}
    </div>
  )
}

function AdminAnalysis() {
  const [data, setData] = useState(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const loadAnalysis = async () => {
      const res = await api.get('/admin/analysis')
      if (res.data.success) setData(res.data)
    }

    loadAnalysis().catch(() => setMessage('Error loading admin analysis from the server'))
  }, [])

  const bestCategory = useMemo(() => {
    if (!data?.categorySales?.length) return 'No sales yet'
    return data.categorySales[0].category
  }, [data])

  const overview = data?.overview || {}

  return (
    <div className="admin-analysis-page">
      <div className="user-page-header">
        <div>
          <span className="premium-badge premium-badge-indigo">Analysis</span>
          <h1>Store performance analysis.</h1>
          <p>Track sales, product demand, stock risk, customer value, and support health from one admin page.</p>
        </div>
      </div>

      {message && <div className="profile-message mb-3">{message}</div>}

      <div className="dashboard-metrics analysis-metrics">
        <article><span>Revenue</span><strong>{money(overview.revenue)}</strong><p>Total confirmed order value</p></article>
        <article><span>Orders</span><strong>{overview.orders || 0}</strong><p>{money(overview.averageOrderValue)} average order</p></article>
        <article><span>Customers</span><strong>{overview.customers || 0}</strong><p>Registered users</p></article>
        <article><span>Products</span><strong>{overview.products || 0}</strong><p>{bestCategory} leads sales</p></article>
        <article><span>Reviews</span><strong>{overview.reviews || 0}</strong><p>Product feedback records</p></article>
        <article><span>Tickets</span><strong>{overview.tickets || 0}</strong><p>Support requests</p></article>
      </div>

      <div className="analysis-grid">
        <section className="dashboard-panel analysis-panel">
          <div className="dashboard-panel-heading">
            <h2>Monthly revenue</h2>
            <span>{data?.monthlySales?.length || 0} months</span>
          </div>
          <BarList items={data?.monthlySales || []} labelKey="month" valueKey="revenue" formatValue={money} />
        </section>

        <section className="dashboard-panel analysis-panel">
          <div className="dashboard-panel-heading">
            <h2>Category sales</h2>
            <span>Revenue</span>
          </div>
          <BarList items={data?.categorySales || []} labelKey="category" valueKey="revenue" formatValue={money} />
        </section>
      </div>

      <div className="analysis-grid analysis-grid-wide">
        <section className="dashboard-panel analysis-panel">
          <div className="dashboard-panel-heading">
            <h2>Top products</h2>
            <span>Sales, rating, wishlist</span>
          </div>
          <div className="analysis-table-wrap">
            <table className="admin-table analysis-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Sold</th>
                  <th>Revenue</th>
                  <th>Rating</th>
                  <th>Wishlist</th>
                  <th>Stock</th>
                </tr>
              </thead>
              <tbody>
                {(data?.topProducts || []).map((product) => (
                  <tr key={product.id}>
                    <td><strong>{product.name}</strong><span>{product.brand || 'ByteStore'}</span></td>
                    <td>{product.category}</td>
                    <td>{product.quantitySold}</td>
                    <td>{money(product.revenue)}</td>
                    <td>{Number(product.rating || 0).toFixed(1)}</td>
                    <td>{product.wishlistCount}</td>
                    <td>{product.stockQuantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <div className="analysis-grid">
        <section className="dashboard-panel analysis-panel">
          <div className="dashboard-panel-heading">
            <h2>Most active customers</h2>
            <span>Total spent</span>
          </div>
          <div className="analysis-list">
            {(data?.customerLeaders || []).map((customer) => (
              <article className="analysis-list-card" key={customer.id}>
                <div>
                  <strong>{customer.name}</strong>
                  <span>{customer.email}</span>
                </div>
                <div>
                  <b>{money(customer.totalSpent)}</b>
                  <small>{customer.orders} orders, {customer.reviews} reviews</small>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="dashboard-panel analysis-panel">
          <div className="dashboard-panel-heading">
            <h2>Support and stock risk</h2>
            <span>Operations</span>
          </div>
          <BarList items={data?.supportStatus || []} labelKey="status" valueKey="count" />
          <div className="analysis-stock-list">
            {(data?.lowStock || []).map((product) => (
              <div key={product.id}>
                <span>{product.name}</span>
                <strong>{product.stockQuantity} left</strong>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

export default AdminAnalysis
