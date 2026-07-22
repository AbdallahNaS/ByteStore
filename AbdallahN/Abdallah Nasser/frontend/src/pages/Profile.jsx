import { useEffect, useState } from 'react'
import { api, getCurrentUser, setCurrentUser } from '../api'

const formatDateValue = (value) => value ? String(value).slice(0, 10) : ''

function Profile() {
  const sessionUser = getCurrentUser()
  const [user, setUser] = useState(sessionUser)
  const [isEditing, setIsEditing] = useState(false)
  const [message, setMessage] = useState('')
  const [form, setForm] = useState({
    name: sessionUser?.name || '',
    email: sessionUser?.email || '',
    phoneNumber: sessionUser?.phoneNumber || '',
    city: sessionUser?.city || '',
    address: sessionUser?.address || '',
    dateOfBirth: formatDateValue(sessionUser?.dateOfBirth),
  })

  useEffect(() => {
    const loadProfile = async () => {
      if (!sessionUser?.id) return

      try {
        const res = await api.get(`/customers/${sessionUser.id}`)
        if (res.data.success) {
          const nextUser = res.data.user
          setUser(nextUser)
          setCurrentUser(nextUser)
          setForm({
            name: nextUser.name || '',
            email: nextUser.email || '',
            phoneNumber: nextUser.phoneNumber || '',
            city: nextUser.city || '',
            address: nextUser.address || '',
            dateOfBirth: formatDateValue(nextUser.dateOfBirth),
          })
        }
      } catch {
        setMessage('Error loading profile from the server')
      }
    }

    loadProfile()
  }, [sessionUser?.id])

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const handleSave = async (e) => {
    e.preventDefault()

    if (!user?.id) {
      setMessage('Please log in again before updating your profile.')
      return
    }

    try {
      const res = await api.put(`/profile/${user.id}`, form)

      if (res.data.success) {
        setCurrentUser(res.data.user)
        setUser(res.data.user)
        setMessage('Profile updated successfully.')
        setIsEditing(false)
      } else {
        setMessage(res.data.message || 'Profile update failed')
      }
    } catch {
      setMessage('Error connecting to the server')
    }
  }

  return (
    <div className="profile-page">
      <div className="user-page-header">
        <div>
          <span className="premium-badge premium-badge-indigo">Profile</span>
          <h1>Your account details.</h1>
          <p>Review and update the information connected to your ByteStore account.</p>
        </div>
      </div>

      <section className="profile-card">
        <div className="profile-card-top">
          <div className="profile-avatar-lg">{(user?.name || 'U').charAt(0).toUpperCase()}</div>
          <div>
            <h2>{user?.name || 'ByteStore User'}</h2>
            <p>{user?.email || 'No email saved yet'}</p>
          </div>
          <button type="button" className="btn profile-edit-btn" onClick={() => setIsEditing((current) => !current)}>
            {isEditing ? 'Cancel' : 'Edit Profile'}
          </button>
        </div>

        {message && <div className="profile-message">{message}</div>}

        {isEditing ? (
          <form className="profile-edit-form" onSubmit={handleSave}>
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
              <input value={form.phoneNumber} onChange={(e) => updateField('phoneNumber', e.target.value)} />
            </label>
            <label>
              City
              <input value={form.city} onChange={(e) => updateField('city', e.target.value)} />
            </label>
            <label>
              Date of birth
              <input type="date" value={form.dateOfBirth || ''} onChange={(e) => updateField('dateOfBirth', e.target.value)} />
            </label>
            <label className="profile-edit-wide">
              Address
              <textarea rows="3" value={form.address} onChange={(e) => updateField('address', e.target.value)} />
            </label>
            <button type="submit" className="btn btn-premium profile-edit-wide">Save Changes</button>
          </form>
        ) : (
          <div className="profile-details">
            <div>
              <span>Full name</span>
              <strong>{user?.name || 'Not available'}</strong>
            </div>
            <div>
              <span>Email address</span>
              <strong>{user?.email || 'Not available'}</strong>
            </div>
            <div>
              <span>Phone number</span>
              <strong>{user?.phoneNumber || 'Not available'}</strong>
            </div>
            <div>
              <span>City</span>
              <strong>{user?.city || 'Not available'}</strong>
            </div>
            <div>
              <span>Date of birth</span>
              <strong>{user?.dateOfBirth || 'Not available'}</strong>
            </div>
            <div>
              <span>Account status</span>
              <strong>Active</strong>
            </div>
            <div className="profile-detail-wide">
              <span>Address</span>
              <strong>{user?.address || 'Not available'}</strong>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}

export default Profile
