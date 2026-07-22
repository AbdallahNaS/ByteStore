const aboutSections = [
  {
    title: 'Local Warranty',
    image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80',
    text: "Every device we sell comes with local warranty support in Lebanon. We handle the repair coordination, shipping, and RMA process so customers do not have to chase suppliers.",
  },
  {
    title: 'Nationwide Delivery',
    image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=900&q=80',
    text: 'From Beirut to Tripoli, Saida, Zahle, and Tyre, we prepare secure packaging and deliver computers, parts, and accessories across Lebanon within 24 to 48 hours.',
  },
  {
    title: 'Expert Support',
    image: 'https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?auto=format&fit=crop&w=900&q=80',
    text: 'Our technicians help with upgrades, troubleshooting, builds, repairs, and setup advice so your laptop or desktop stays fast, clean, and reliable.',
  },
]

function About() {
  return (
    <main className="about-page">
      <section className="about-hero">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-8 text-center animate-fade-up">
              <span className="premium-badge premium-badge-teal mb-3">About ByteStore</span>
              <h1 className="about-title mt-3 mb-4">Technology retail with local care.</h1>
              <p className="about-copy mb-0">
                Founded in the heart of Beirut, ByteStore helps customers across Lebanon buy better laptops, desktops, components, and accessories with honest guidance and dependable support.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="about-sections">
        <div className="container">
          <div className="row g-4">
            {aboutSections.map((section, index) => (
              <div className="col-lg-4" key={section.title}>
                <article className={`about-section-card animate-fade-up delay-${index + 1}`}>
                  <img src={section.image} alt={section.title} />
                  <div className="about-section-body">
                    <span>0{index + 1}</span>
                    <h2>{section.title}</h2>
                    <p>{section.text}</p>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}

export default About
