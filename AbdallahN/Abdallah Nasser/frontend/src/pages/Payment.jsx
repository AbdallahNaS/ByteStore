import { useEffect, useMemo, useState } from 'react'
import { api, getCurrentUser } from '../api'

function Payment() {
  const user = getCurrentUser()
  const [cart, setCart] = useState({ items: [], total: 0, count: 0 })
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phoneNumber || '',
    address: user?.address || '',
    city: user?.city || '',
    notes: '',
  })
  const [message, setMessage] = useState('')

  useEffect(() => {
    const loadCart = async () => {
      if (!user?.id) return
      const res = await api.get(`/cart/${user.id}`)
      if (res.data.success) setCart({ items: res.data.items, total: res.data.total, count: res.data.count })
    }

    loadCart().catch(() => setMessage('Error loading cart from the server'))
  }, [user?.id])

  const subtotal = useMemo(() => Number(cart.total || 0), [cart.total])
  const delivery = cart.items.length ? 5 : 0
  const total = subtotal + delivery

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      const shippingAddress = `${form.name}\n${form.phone}\n${form.address}\n${form.city}\n${form.notes}`.trim()
      const res = await api.post('/orders', {
        customerId: user.id,
        shippingAddress,
        paymentMethod: 'Cash on delivery',
      })

      if (res.data.success) {
        setCart({ items: [], total: 0, count: 0 })
        setMessage('Order placed successfully. Payment method: cash on delivery.')
      } else {
        setMessage(res.data.message || 'Order failed')
      }
    } catch {
      setMessage('Failed to place order')
    }
  }

  return (
    <div className="payment-page">
      <div className="user-page-header">
        <div>
          <span className="premium-badge premium-badge-amber">Payment</span>
          <h1>Complete your order.</h1>
          <p>Fill your delivery details and confirm cash on delivery for your ByteStore cart.</p>
        </div>
      </div>

      <div className="payment-grid">
        <form className="payment-form" onSubmit={handleSubmit}>
          <h2>Delivery details</h2>
          {message && <div className="alert alert-success">{message}</div>}
          <div className="payment-form-grid">
            <label>
              Full name
              <input value={form.name} onChange={(e) => updateField('name', e.target.value)} required />
            </label>
            <label>
              Email address
              <input type="email" value={form.email} onChange={(e) => updateField('email', e.target.value)} required />
            </label>
            <label>
              Phone number
              <input value={form.phone} onChange={(e) => updateField('phone', e.target.value)} required />
            </label>
            <label>
              City
              <input value={form.city} onChange={(e) => updateField('city', e.target.value)} required />
            </label>
          </div>
          <label>
            Delivery address
            <textarea value={form.address} onChange={(e) => updateField('address', e.target.value)} rows="3" required />
          </label>
          <label>
            Notes
            <textarea value={form.notes} onChange={(e) => updateField('notes', e.target.value)} rows="3" />
          </label>

          <div className="payment-method">
            <span>Payment method</span>
            <strong>Cash on delivery</strong>
          </div>

          <button type="submit" className="btn btn-premium w-100" disabled={cart.items.length === 0}>
            Confirm Order
          </button>
        </form>

        <aside className="order-summary">
          <h2>Order summary</h2>
          {cart.items.length === 0 ? (
            <p className="cart-empty">Your cart is empty.</p>
          ) : (
            <div className="order-items">
              {cart.items.map((item) => (
                <div className="order-item" key={item.id}>
                  <img src={item.image} alt={item.name} />
                  <div>
                    <strong>{item.name}</strong>
                    <span>Qty {item.quantity}</span>
                  </div>
                  <b>${(item.price * item.quantity).toFixed(2)}</b>
                </div>
              ))}
            </div>
          )}
          <div className="order-totals">
            <div>
              <span>Subtotal</span>
              <strong>${subtotal.toFixed(2)}</strong>
            </div>
            <div>
              <span>Delivery</span>
              <strong>${delivery.toFixed(2)}</strong>
            </div>
            <div className="order-total-row">
              <span>Total</span>
              <strong>${total.toFixed(2)}</strong>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}

export default Payment
