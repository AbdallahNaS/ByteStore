import { useEffect, useState } from 'react'
import { api, getCurrentUser } from '../api'

function OrderHistory() {
  const user = getCurrentUser()
  const [orders, setOrders] = useState([])
  const [message, setMessage] = useState('')

  useEffect(() => {
    const loadOrders = async () => {
      if (!user?.id) return
      const res = await api.get(`/orders/${user.id}`)
      if (res.data.success) setOrders(res.data.orders)
    }

    loadOrders().catch(() => setMessage('Error loading orders from the server'))
  }, [user?.id])

  return (
    <div className="orders-page">
      <div className="user-page-header">
        <div>
          <span className="premium-badge premium-badge-teal">Order history</span>
          <h1>Your previous orders.</h1>
          <p>Cash-on-delivery orders confirmed from your payment page are saved here.</p>
        </div>
      </div>

      {message && <div className="profile-message mb-3">{message}</div>}

      {orders.length === 0 ? (
        <section className="empty-state wishlist-empty">
          <strong>No orders yet</strong>
          <p>Your completed orders will appear here after checkout.</p>
        </section>
      ) : (
        <section className="orders-list">
          {orders.map((order) => (
            <article className="order-history-card" key={order.id}>
              <div className="order-history-top">
                <div>
                  <span>Order #{order.id}</span>
                  <h2>{order.status}</h2>
                </div>
                <strong>${order.total.toFixed(2)}</strong>
              </div>
              <div className="order-history-meta">
                <span>{new Date(order.date).toLocaleDateString()}</span>
                <span>{order.paymentMethod}</span>
                <span>{order.items.length} items</span>
              </div>
              <div className="order-history-items">
                {order.items.map((item) => (
                  <div key={item.id}>
                    <img src={item.image} alt={item.name} />
                    <div>
                      <span>{item.name}</span>
                      <small>${item.price.toFixed(2)} x {item.quantity}</small>
                    </div>
                    <strong>${(item.price * item.quantity).toFixed(2)}</strong>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  )
}

export default OrderHistory
