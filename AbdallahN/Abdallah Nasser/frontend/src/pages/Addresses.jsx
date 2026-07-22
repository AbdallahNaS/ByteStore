import { useCallback, useEffect, useState } from 'react'
import { api, getCurrentUser } from '../api'

function Addresses() {
  const user = getCurrentUser()
  const [addresses, setAddresses] = useState([])
  const [message, setMessage] = useState('')
  const [form, setForm] = useState({
    label: 'Home',
    fullName: user?.name || '',
    phoneNumber: user?.phoneNumber || '',
    city: user?.city || '',
    streetAddress: user?.address || '',
    isDefault: true,
  })

  const loadAddresses = useCallback(async () => {
    if (!user?.id) return
    const res = await api.get(`/addresses/${user.id}`)
    if (res.data.success) setAddresses(res.data.addresses)
  }, [user?.id])

  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        await loadAddresses()
      } catch {
        setMessage('Error loading addresses from the server')
      }
    }

    fetchAddresses()
  }, [loadAddresses])

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      const res = await api.post('/addresses', { customerId: user.id, ...form })
      if (res.data.success) {
        setMessage('Address saved successfully.')
        setForm({
          label: 'Home',
          fullName: user?.name || '',
          phoneNumber: user?.phoneNumber || '',
          city: user?.city || '',
          streetAddress: '',
          isDefault: false,
        })
        await loadAddresses()
      }
    } catch {
      setMessage('Failed to save address')
    }
  }

  const removeAddress = async (addressId) => {
    try {
      await api.delete(`/addresses/${user.id}/${addressId}`)
      setAddresses((current) => current.filter((address) => address.id !== addressId))
    } catch {
      setMessage('Failed to remove address')
    }
  }

  return (
    <div className="addresses-page">
      <div className="user-page-header">
        <div>
          <span className="premium-badge premium-badge-teal">Addresses</span>
          <h1>Delivery addresses.</h1>
          <p>Save delivery details once and reuse them for faster checkout and support follow-up.</p>
        </div>
      </div>

      {message && <div className="profile-message mb-3">{message}</div>}

      <div className="support-grid">
        <form className="support-form" onSubmit={handleSubmit}>
          <h2>Add address</h2>
          <div className="payment-form-grid">
            <label>
              Label
              <input value={form.label} onChange={(e) => updateField('label', e.target.value)} required />
            </label>
            <label>
              Full name
              <input value={form.fullName} onChange={(e) => updateField('fullName', e.target.value)} required />
            </label>
            <label>
              Phone number
              <input value={form.phoneNumber} onChange={(e) => updateField('phoneNumber', e.target.value)} required />
            </label>
            <label>
              City
              <input value={form.city} onChange={(e) => updateField('city', e.target.value)} required />
            </label>
          </div>
          <label>
            Street address
            <textarea rows="3" value={form.streetAddress} onChange={(e) => updateField('streetAddress', e.target.value)} required />
          </label>
          <label className="support-check">
            <input type="checkbox" checked={form.isDefault} onChange={(e) => updateField('isDefault', e.target.checked)} />
            Make this my default address
          </label>
          <button type="submit" className="btn btn-premium">Save Address</button>
        </form>

        <section className="support-list">
          <h2>Saved addresses</h2>
          {addresses.length === 0 ? (
            <div className="empty-state">
              <strong>No addresses yet</strong>
              <p>Your saved delivery addresses will appear here.</p>
            </div>
          ) : (
            addresses.map((address) => (
              <article className="support-card" key={address.id}>
                <div className="support-card-top">
                  <div>
                    <span>{address.isDefault ? 'Default address' : 'Saved address'}</span>
                    <h3>{address.label}</h3>
                  </div>
                  <button type="button" className="btn product-save-btn" onClick={() => removeAddress(address.id)}>Remove</button>
                </div>
                <p>{address.fullName} - {address.phoneNumber}</p>
                <p>{address.streetAddress}, {address.city}</p>
              </article>
            ))
          )}
        </section>
      </div>
    </div>
  )
}

export default Addresses
