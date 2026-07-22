import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import heroImage from '../assets/hero.png'
import { api } from '../api'

const services = [
  'Same-week local delivery',
  'Warranty support',
  'Build consultation',
  'Setup and upgrades',
]

function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([])

  useEffect(() => {
    const loadProducts = async () => {
      const res = await api.get('/products')
      if (res.data.success) setFeaturedProducts(res.data.products.slice(0, 4))
    }

    loadProducts().catch(() => setFeaturedProducts([]))
  }, [])

  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6 animate-fade-up">
              <span className="premium-badge premium-badge-teal mb-4">Premium computer store</span>
              <h1 className="home-hero-title mt-4 mb-4">
                Modern PCs, laptops, and parts for serious performance.
              </h1>
              <p className="home-hero-copy mb-4">
                ByteStore helps gamers, students, creators, and professionals in Lebanon choose reliable hardware with clean builds, fair recommendations, and fast support.
              </p>
              <div className="d-flex flex-wrap gap-3 mb-5">
                <button className="btn btn-premium btn-lg" type="button">Shop Collection</button>
                <button className="btn btn-premium-outline btn-lg" type="button">Build a PC</button>
              </div>
              <div className="home-stats">
                <div>
                  <strong>250+</strong>
                  <span>Products</span>
                </div>
                <div>
                  <strong>48h</strong>
                  <span>Fast delivery</span>
                </div>
                <div>
                  <strong>4.9</strong>
                  <span>Customer rating</span>
                </div>
              </div>
            </div>

            <div className="col-lg-6 animate-fade-up delay-1">
              <div className="hero-showcase">
                <div className="hero-showcase-panel">
                  <span className="premium-badge premium-badge-indigo">Featured build</span>
                  <img src={heroImage} alt="Premium computer hardware platform" className="hero-product-img animate-float" />
                  <div className="hero-spec-card">
                    <span>RTX-ready desktop</span>
                    <strong>Ryzen 7 / 32GB RAM / 1TB NVMe</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="home-section">
        <div className="container">
          <div className="section-heading">
            <span className="premium-badge premium-badge-indigo">Featured products</span>
            <h2>Fresh hardware from the ByteStore catalog</h2>
          </div>
          <div className="home-product-grid">
            {featuredProducts.map((product, index) => (
              <article className={`home-product-card card-hover animate-fade-up delay-${(index % 3) + 1}`} key={product.id}>
                <div className="home-product-image">
                  <img src={product.image} alt={product.name} />
                </div>
                <div className="home-product-body">
                  <div className="product-meta">
                    <span>{product.category}</span>
                    <strong>${Number(product.price || 0).toFixed(2)}</strong>
                  </div>
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                  <Link className="category-link" to="/products">View product</Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="home-section home-feature-band">
        <div className="container">
          <div className="row align-items-center g-4">
            <div className="col-lg-7">
              <span className="premium-badge premium-badge-amber mb-3">Recommended setup</span>
              <h2>Performance builds designed around your real budget.</h2>
              <p>
                Tell us what you play, study, or create. We match the right CPU, GPU, cooling, power supply, and monitor so your system feels fast today and stays practical tomorrow.
              </p>
            </div>
            <div className="col-lg-5">
              <div className="build-card">
                <div>
                  <span>Gaming and creator build</span>
                  <strong>Balanced 1440p performance</strong>
                </div>
                <ul>
                  <li>High airflow case and quiet cooling</li>
                  <li>Fast NVMe storage for games and projects</li>
                  <li>Upgrade-ready motherboard and PSU</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="home-section">
        <div className="container">
          <div className="services-grid glass-card-light">
            {services.map((service) => (
              <div className="service-item" key={service}>
                <span></span>
                <strong>{service}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="home-section pt-0">
        <div className="container">
          <div className="home-cta text-center">
            <span className="premium-badge premium-badge-teal mb-3">Ready to upgrade?</span>
            <h2>Find the right device or build your next PC with ByteStore.</h2>
            <button className="btn btn-premium btn-lg mt-3" type="button">Start Shopping</button>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Home
