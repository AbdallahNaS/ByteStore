import { useCallback, useEffect, useState } from 'react'
import { api, getCurrentUser } from '../api'

const configs = {
  users: {
    title: 'User management',
    badge: 'Customers',
    description: 'View, filter, edit, and delete customer accounts.',
    endpoint: '/admin/users',
    collection: 'users',
    searchPlaceholder: 'Search name, email, or phone',
    filter: { key: 'city', label: 'City', options: ['Beirut', 'Tripoli', 'Sidon', 'Byblos', 'Zahle'] },
    columns: ['name', 'email', 'phoneNumber', 'city'],
    fields: [
      ['name', 'Name', 'text'],
      ['email', 'Email', 'email'],
      ['phoneNumber', 'Phone', 'text'],
      ['city', 'City', 'text'],
      ['address', 'Address', 'textarea'],
      ['dateOfBirth', 'Date of birth', 'date'],
    ],
  },
  products: {
    title: 'Product management',
    badge: 'Catalog',
    description: 'Create products and manage catalog details, stock, categories, and pricing.',
    endpoint: '/admin/products',
    collection: 'products',
    canCreate: true,
    searchPlaceholder: 'Search product, brand, or serial',
    filter: { key: 'stock', label: 'Stock', options: [{ label: 'Low stock', value: 'low' }, { label: 'Out of stock', value: 'out' }] },
    columns: ['name', 'brand', 'category', 'price', 'stockQuantity'],
    fields: [
      ['serialNumber', 'Serial number', 'text'],
      ['name', 'Name', 'text'],
      ['brand', 'Brand', 'text'],
      ['category', 'Category', 'text'],
      ['processor', 'Processor', 'text'],
      ['ram', 'RAM', 'text'],
      ['storage', 'Storage', 'text'],
      ['image', 'Image URL', 'text'],
      ['description', 'Description', 'textarea'],
      ['details', 'Details', 'textarea'],
      ['price', 'Price', 'number'],
      ['stockQuantity', 'Stock quantity', 'number'],
    ],
  },
  reviews: {
    title: 'Review management',
    badge: 'Feedback',
    description: 'View, filter, edit, and delete product reviews.',
    endpoint: '/admin/reviews',
    collection: 'reviews',
    searchPlaceholder: 'Search customer, product, or comment',
    filter: { key: 'rating', label: 'Rating', options: ['1', '2', '3', '4', '5'] },
    columns: ['customerName', 'productName', 'rating', 'comment'],
    fields: [
      ['rating', 'Rating', 'number'],
      ['comment', 'Comment', 'textarea'],
    ],
  },
  tickets: {
    title: 'Ticket management',
    badge: 'Support',
    description: 'View, filter, edit, delete, and respond to support tickets.',
    endpoint: '/admin/tickets',
    collection: 'tickets',
    searchPlaceholder: 'Search title, category, message, or customer',
    filter: { key: 'status', label: 'Status', options: ['Open', 'In progress', 'Resolved', 'Closed'] },
    columns: ['customerName', 'title', 'category', 'status'],
    fields: [
      ['title', 'Title', 'text'],
      ['category', 'Category', 'text'],
      ['status', 'Status', 'select', ['Open', 'In progress', 'Resolved', 'Closed']],
      ['message', 'Message', 'textarea'],
      ['adminResponse', 'Admin response', 'textarea'],
    ],
  },
}

const emptyProduct = {
  serialNumber: '',
  name: '',
  brand: '',
  category: '',
  processor: '',
  ram: '',
  storage: '',
  image: '',
  description: '',
  details: '',
  price: 0,
  stockQuantity: 0,
}

function AdminManagement({ type }) {
  const admin = getCurrentUser()
  const config = configs[type]
  const [rows, setRows] = useState([])
  const [filters, setFilters] = useState({ search: '', [config.filter?.key || 'filter']: '' })
  const [editing, setEditing] = useState(null)
  const [message, setMessage] = useState('')

  const loadRows = useCallback(async () => {
    const res = await api.get(config.endpoint, { params: filters })
    if (res.data.success) setRows(res.data[config.collection])
  }, [config.collection, config.endpoint, filters])

  useEffect(() => {
    loadRows().catch(() => setMessage(`Error loading ${config.title.toLowerCase()} from the server`))
  }, [loadRows, config.title])

  const updateEditing = (field, value) => {
    setEditing((current) => ({ ...current, [field]: value }))
  }

  const displayValue = (row, column) => {
    if (column === 'price') return `$${Number(row.price || 0).toFixed(2)}`
    return row[column] || '-'
  }

  const startCreate = () => {
    setEditing({ ...emptyProduct, adminId: admin?.id, isNew: true })
  }

  const saveRow = async (e) => {
    e.preventDefault()
    try {
      const payload = { ...editing, adminId: admin?.id }
      const res = editing.isNew
        ? await api.post(config.endpoint, payload)
        : await api.put(`${config.endpoint}/${editing.id}`, payload)

      if (res.data.success) {
        setMessage(res.data.message)
        setEditing(null)
        await loadRows()
      }
    } catch {
      setMessage('Save failed. Check the required fields and try again.')
    }
  }

  const deleteRow = async (row) => {
    if (!window.confirm(`Delete ${row.name || row.title || `record #${row.id}`}?`)) return

    try {
      const res = await api.delete(`${config.endpoint}/${row.id}`)
      if (res.data.success) {
        setMessage(res.data.message)
        await loadRows()
      }
    } catch {
      setMessage('Delete failed. The record may still be connected to other database data.')
    }
  }

  return (
    <div>
      <div className="user-page-header admin-header">
        <div>
          <span className="premium-badge premium-badge-teal">{config.badge}</span>
          <h1>{config.title}.</h1>
          <p>{config.description}</p>
        </div>
        {config.canCreate && <button type="button" className="btn btn-premium" onClick={startCreate}>Add Product</button>}
      </div>

      {message && <div className="profile-message mb-3">{message}</div>}

      <section className="product-filter-panel admin-filter-panel">
        <div className="filter-field filter-search">
          <label>Search</label>
          <input type="search" placeholder={config.searchPlaceholder} value={filters.search} onChange={(e) => setFilters((current) => ({ ...current, search: e.target.value }))} />
        </div>
        {config.filter && (
          <div className="filter-field">
            <label>{config.filter.label}</label>
            <select value={filters[config.filter.key]} onChange={(e) => setFilters((current) => ({ ...current, [config.filter.key]: e.target.value }))}>
              <option value="">All</option>
              {config.filter.options.map((option) => {
                const value = typeof option === 'string' ? option : option.value
                const label = typeof option === 'string' ? option : option.label
                return <option key={value} value={value}>{label}</option>
              })}
            </select>
          </div>
        )}
      </section>

      <section className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              {config.columns.map((column) => <th key={column}>{column.replace(/([A-Z])/g, ' $1')}</th>)}
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                {config.columns.map((column) => <td key={column}>{displayValue(row, column)}</td>)}
                <td>
                  <div className="admin-table-actions">
                    <button type="button" className="btn product-detail-btn" onClick={() => setEditing(row)}>Edit</button>
                    <button type="button" className="btn btn-outline-danger" onClick={() => deleteRow(row)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={config.columns.length + 1}>No records found.</td></tr>
            )}
          </tbody>
        </table>
      </section>

      {editing && (
        <div className="product-detail-overlay">
          <form className="admin-edit-panel" onSubmit={saveRow}>
            <button type="button" className="product-detail-icon-close" onClick={() => setEditing(null)} aria-label="Close editor">x</button>
            <h2>{editing.isNew ? 'Create record' : `Edit #${editing.id}`}</h2>
            <div className="admin-edit-grid">
              {config.fields.map(([field, label, inputType, options]) => (
                <label key={field} className={inputType === 'textarea' ? 'admin-edit-wide' : ''}>
                  {label}
                  {inputType === 'textarea' ? (
                    <textarea rows="4" value={editing[field] || ''} onChange={(e) => updateEditing(field, e.target.value)} />
                  ) : inputType === 'select' ? (
                    <select value={editing[field] || ''} onChange={(e) => updateEditing(field, e.target.value)}>
                      {options.map((option) => <option key={option} value={option}>{option}</option>)}
                    </select>
                  ) : (
                    <input type={inputType} value={editing[field] ?? ''} onChange={(e) => updateEditing(field, e.target.value)} />
                  )}
                </label>
              ))}
            </div>
            <button type="submit" className="btn btn-premium">Save Changes</button>
          </form>
        </div>
      )}
    </div>
  )
}

export default AdminManagement
