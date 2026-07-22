import { useEffect, useState } from 'react'
import RatingStars from '../components/RatingStars'
import { api, getCurrentUser } from '../api'

function Wishlist() {
  const user = getCurrentUser()
  const [savedProducts, setSavedProducts] = useState([])
  const [message, setMessage] = useState('')

  useEffect(() => {
    const loadWishlist = async () => {
      if (!user?.id) return
      try {
        const res = await api.get(`/wishlist/${user.id}`)
        if (res.data.success) setSavedProducts(res.data.products)
      } catch {
        setMessage('Error loading wishlist from the server')
      }
    }

    loadWishlist()
  }, [user?.id])

  const removeFromWishlist = async (productId) => {
    try {
      await api.delete(`/wishlist/${user.id}/${productId}`)
      setSavedProducts((current) => current.filter((product) => product.id !== productId))
    } catch {
      setMessage('Failed to remove product from wishlist')
    }
  }

  const addToCart = async (product) => {
    try {
      await api.post('/cart', { customerId: user.id, productId: product.id, quantity: 1 })
      setMessage('Product added to cart.')
    } catch {
      setMessage('Failed to add product to cart')
    }
  }

  return (
    <div className="wishlist-page">
      <div className="user-page-header">
        <div>
          <span className="premium-badge premium-badge-amber">Wishlist</span>
          <h1>Saved for later.</h1>
          <p>Products you save from the shop appear here automatically so you can compare or buy them later.</p>
        </div>
      </div>

      {message && <div className="profile-message mb-3">{message}</div>}

      {savedProducts.length === 0 ? (
        <section className="empty-state wishlist-empty">
          <strong>No wishlist products yet</strong>
          <p>Click the Wishlist button on any product to save it here.</p>
        </section>
      ) : (
        <section className="wishlist-grid">
          {savedProducts.map((product) => (
            <article className="wishlist-card" key={product.id}>
              <img src={product.image} alt={product.name} />
              <div>
                <span className="wishlist-category">{product.category}</span>
                <h2>{product.name}</h2>
                <p>{product.description}</p>
                <RatingStars rating={product.rating} reviews={product.reviews} />
                <strong className="wishlist-price">${product.price}</strong>
                <div className="wishlist-actions">
                  <button type="button" className="btn btn-premium" onClick={() => addToCart(product)}>Add to Cart</button>
                  <button type="button" className="btn product-save-btn" onClick={() => removeFromWishlist(product.id)}>Remove</button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  )
}

export default Wishlist
