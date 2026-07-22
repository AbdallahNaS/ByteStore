import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import RatingStars from '../components/RatingStars'
import { api, getCurrentUser } from '../api'

function Products() {
  const navigate = useNavigate()
  const user = getCurrentUser()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState(['All'])
  const [category, setCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [maxPrice, setMaxPrice] = useState(1500)
  const [minRating, setMinRating] = useState(0)
  const [wishlist, setWishlist] = useState([])
  const [cart, setCart] = useState({ items: [], total: 0, count: 0 })
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [selectedReviews, setSelectedReviews] = useState([])
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' })
  const [reviewMessage, setReviewMessage] = useState('')
  const [message, setMessage] = useState('')

  const loadProducts = async () => {
    const res = await api.get('/products')
    if (res.data.success) {
      setProducts(res.data.products)
      setCategories(res.data.categories)
    }
  }

  const loadWishlist = async (customerId) => {
    if (!customerId) return
    const res = await api.get(`/wishlist/${customerId}`)
    if (res.data.success) setWishlist(res.data.products.map((product) => product.id))
  }

  const loadCart = async (customerId) => {
    if (!customerId) return
    const res = await api.get(`/cart/${customerId}`)
    if (res.data.success) {
      setCart({ items: res.data.items, total: res.data.total, count: res.data.count })
    }
  }

  useEffect(() => {
    const loadPage = async () => {
      try {
        await loadProducts()
        await loadWishlist(user?.id)
        await loadCart(user?.id)
      } catch {
        setMessage('Error loading products from the server')
      }
    }

    loadPage()
  }, [user?.id])

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory = category === 'All' || product.category === category
      const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase())
      const matchesPrice = product.price <= maxPrice
      const matchesRating = product.rating >= minRating

      return matchesCategory && matchesSearch && matchesPrice && matchesRating
    })
  }, [products, category, search, maxPrice, minRating])

  const addToCart = async (product) => {
    if (!user?.id) {
      setMessage('Please log in again before adding products to cart.')
      return
    }

    try {
      const res = await api.post('/cart', { customerId: user.id, productId: product.id, quantity: 1 })
      if (res.data.success) {
        setCart({ items: res.data.items, total: res.data.total, count: res.data.count })
      }
    } catch {
      setMessage('Failed to update cart')
    }
  }

  const toggleWishlist = async (productId) => {
    if (!user?.id) {
      setMessage('Please log in again before saving products.')
      return
    }

    try {
      if (wishlist.includes(productId)) {
        await api.delete(`/wishlist/${user.id}/${productId}`)
        setWishlist((current) => current.filter((id) => id !== productId))
      } else {
        await api.post('/wishlist', { customerId: user.id, productId })
        setWishlist((current) => [...current, productId])
      }
    } catch {
      setMessage('Failed to update wishlist')
    }
  }

  const openProductDetails = async (product) => {
    setSelectedProduct(product)
    setReviewForm({ rating: 5, comment: '' })
    setReviewMessage('')

    try {
      const res = await api.get(`/products/${product.id}/reviews`)
      if (res.data.success) setSelectedReviews(res.data.reviews)
    } catch {
      setSelectedReviews([])
    }
  }

  const submitReview = async (e) => {
    e.preventDefault()

    if (!user?.id) {
      setReviewMessage('Please log in again before submitting a review.')
      return
    }

    try {
      const res = await api.post('/reviews', {
        customerId: user.id,
        productId: selectedProduct.id,
        rating: reviewForm.rating,
        comment: reviewForm.comment,
      })

      if (res.data.success) {
        setReviewMessage('Review saved successfully.')
        setReviewForm({ rating: 5, comment: '' })
        await loadProducts()
        await openProductDetails(selectedProduct)
      }
    } catch {
      setReviewMessage('Failed to save review')
    }
  }

  return (
    <div className="products-page">
      <div className="user-page-header">
        <div>
          <span className="premium-badge premium-badge-teal">Products</span>
          <h1>Shop performance tech.</h1>
          <p>Filter laptops, desktops, components, monitors, and accessories before adding them to your cart.</p>
        </div>
      </div>

      {message && <div className="profile-message mb-3">{message}</div>}

      <section className="product-filter-panel">
        <div className="filter-field filter-search">
          <label>Search</label>
          <input type="search" placeholder="Search products" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="filter-field">
          <label>Category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {categories.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>
        <div className="filter-field">
          <label>Max price: ${maxPrice}</label>
          <input type="range" min="100" max="1500" step="50" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} />
        </div>
        <div className="filter-field">
          <label>Rating</label>
          <select value={minRating} onChange={(e) => setMinRating(Number(e.target.value))}>
            <option value="0">All reviews</option>
            <option value="4.5">4.5 stars and up</option>
            <option value="4.7">4.7 stars and up</option>
            <option value="4.8">4.8 stars and up</option>
          </select>
        </div>
      </section>

      <section className="products-grid">
        {filteredProducts.map((product) => (
          <article className="product-card" key={product.id}>
            <div className="product-image-wrap">
              <img src={product.image} alt={product.name} />
              <button type="button" className={`wishlist-btn ${wishlist.includes(product.id) ? 'active' : ''}`} onClick={() => toggleWishlist(product.id)} aria-label="Save to wishlist">
                W
              </button>
            </div>
            <div className="product-card-body">
              <div className="product-meta">
                <span>{product.category}</span>
                <strong>${product.price}</strong>
              </div>
              <h2>{product.name}</h2>
              <p>{product.description}</p>
              <div className="product-review">
                <RatingStars rating={product.rating} reviews={product.reviews} />
              </div>
              <div className="product-actions">
                <button type="button" className="btn product-detail-btn" onClick={() => openProductDetails(product)}>View Details</button>
                <button type="button" className="btn btn-premium product-cart-btn" onClick={() => addToCart(product)}>Add to Cart</button>
                <button type="button" className="btn product-save-btn" onClick={() => toggleWishlist(product.id)}>
                  {wishlist.includes(product.id) ? 'Saved' : 'Wishlist'}
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>

      {selectedProduct && (
        <div className="product-detail-overlay">
          <section className="product-detail-panel product-detail-card" role="dialog" aria-modal="true" aria-labelledby="product-detail-title">
            <button type="button" className="product-detail-icon-close" onClick={() => setSelectedProduct(null)} aria-label="Close product details">x</button>
            <img src={selectedProduct.image} alt={selectedProduct.name} />
            <div className="product-detail-content">
              <div className="product-detail-heading">
                <span className="premium-badge premium-badge-indigo">{selectedProduct.category}</span>
                <strong className="product-detail-price">${selectedProduct.price}</strong>
              </div>
              <h2 id="product-detail-title">{selectedProduct.name}</h2>
              <RatingStars rating={selectedProduct.rating} reviews={selectedProduct.reviews} />
              <p>{selectedProduct.details}</p>
              <div className="product-detail-list">
                <div><span>Serial number</span><strong>{selectedProduct.serialNumber}</strong></div>
                <div><span>Quantity available</span><strong>{selectedProduct.stockQuantity}</strong></div>
                <div><span>Price</span><strong>${selectedProduct.price}</strong></div>
                <div><span>Details</span><strong>{selectedProduct.processor || selectedProduct.ram || selectedProduct.storage ? `${selectedProduct.processor} ${selectedProduct.ram} ${selectedProduct.storage}` : selectedProduct.details}</strong></div>
              </div>

              <form className="product-review-form" onSubmit={submitReview}>
                <h3>Add your review</h3>
                {reviewMessage && <div className="review-message">{reviewMessage}</div>}
                <div className="review-star-field" aria-label="Choose review rating">
                  <span>Rating</span>
                  <div>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button type="button" key={star} className={star <= reviewForm.rating ? 'active' : ''} onClick={() => setReviewForm((current) => ({ ...current, rating: star }))} aria-label={`${star} star rating`}>
                        &#9733;
                      </button>
                    ))}
                  </div>
                </div>
                <label>
                  Review
                  <textarea rows="3" placeholder="Write your product experience" value={reviewForm.comment} onChange={(e) => setReviewForm((current) => ({ ...current, comment: e.target.value }))} required />
                </label>
                <button type="submit" className="btn product-detail-btn">Submit Review</button>
              </form>

              {selectedReviews.length > 0 && (
                <div className="product-review-form">
                  <h3>Customer reviews</h3>
                  {selectedReviews.map((review) => (
                    <div className="review-message" key={review.id}>
                      <RatingStars rating={review.rating} />
                      <strong>{review.customerName}</strong>
                      <p className="mb-0">{review.comment}</p>
                    </div>
                  ))}
                </div>
              )}

              <button type="button" className="btn btn-premium mt-3" onClick={() => addToCart(selectedProduct)}>Add to Cart</button>
            </div>
          </section>
        </div>
      )}

      <aside className="floating-cart">
        <div className="floating-cart-icon" aria-hidden="true">C</div>
        <div>
          <span>{cart.count} items</span>
          <strong>${Number(cart.total || 0).toFixed(2)}</strong>
        </div>
        <button type="button" onClick={() => navigate('/payment')} disabled={cart.count === 0}>Continue</button>
      </aside>
    </div>
  )
}

export default Products
