import { useCallback, useEffect, useState } from 'react'
import { api, getCurrentUser } from '../api'

function SupportTickets() {
  const user = getCurrentUser()
  const [tickets, setTickets] = useState([])
  const [message, setMessage] = useState('')
  const [form, setForm] = useState({
    title: '',
    category: 'Warranty',
    message: '',
  })

  const loadTickets = useCallback(async () => {
    if (!user?.id) return
    const res = await api.get(`/support-tickets/${user.id}`)
    if (res.data.success) setTickets(res.data.tickets)
  }, [user?.id])

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        await loadTickets()
      } catch {
        setMessage('Error loading support tickets from the server')
      }
    }

    fetchTickets()
  }, [loadTickets])

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      const res = await api.post('/support-tickets', { customerId: user.id, ...form })
      if (res.data.success) {
        setMessage('Support ticket created successfully.')
        setForm({ title: '', category: 'Warranty', message: '' })
        await loadTickets()
      }
    } catch {
      setMessage('Failed to create support ticket')
    }
  }

  return (
    <div className="support-page">
      <div className="user-page-header">
        <div>
          <span className="premium-badge premium-badge-amber">Support</span>
          <h1>Support tickets.</h1>
          <p>Ask for help with warranty, repairs, orders, delivery, or product questions.</p>
        </div>
      </div>

      {message && <div className="profile-message mb-3">{message}</div>}

      <div className="support-grid">
        <form className="support-form" onSubmit={handleSubmit}>
          <h2>Open a ticket</h2>
          <label>
            Title
            <input value={form.title} onChange={(e) => updateField('title', e.target.value)} required />
          </label>
          <label>
            Category
            <select value={form.category} onChange={(e) => updateField('category', e.target.value)}>
              <option>Warranty</option>
              <option>Repair</option>
              <option>Order</option>
              <option>Delivery</option>
              <option>Product question</option>
            </select>
          </label>
          <label>
            Message
            <textarea rows="5" value={form.message} onChange={(e) => updateField('message', e.target.value)} required />
          </label>
          <button type="submit" className="btn btn-premium">Create Ticket</button>
        </form>

        <section className="support-list">
          <h2>Your tickets</h2>
          {tickets.length === 0 ? (
            <div className="empty-state">
              <strong>No tickets yet</strong>
              <p>Your support requests will appear here.</p>
            </div>
          ) : (
            tickets.map((ticket) => (
              <article className="support-card" key={ticket.id}>
                <div className="support-card-top">
                  <div>
                    <span>{ticket.category}</span>
                    <h3>{ticket.title}</h3>
                  </div>
                  <strong>{ticket.status}</strong>
                </div>
                <p>{ticket.message}</p>
                {ticket.adminResponse && (
                  <div className="review-message">
                    <strong>Admin response</strong>
                    <p className="mb-0">{ticket.adminResponse}</p>
                  </div>
                )}
              </article>
            ))
          )}
        </section>
      </div>
    </div>
  )
}

export default SupportTickets
