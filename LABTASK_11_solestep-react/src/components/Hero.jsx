export default function Hero() {
  return (
    <section id="home" className="bg-white py-5">
      <div className="container">
        <div className="row align-items-center g-5">
          <div className="col-lg-6">
            <span className="badge bg-primary-subtle text-primary mb-3">NEW COLLECTION 2026</span>
            <h1 className="display-4 fw-bold">Step Into Your <span className="text-primary">Style.</span></h1>
            <p className="lead text-secondary">
              Discover comfortable, stylish and high-quality shoes designed for every step of your journey.
            </p>
            <div className="d-flex gap-3 mt-4">
              <a href="#products" className="btn btn-primary btn-lg px-4">Shop Now</a>
              <a href="#reviews" className="btn btn-outline-primary btn-lg px-4">Our Reviews</a>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="bg-primary-subtle rounded-4 p-5 text-center">
              <div className="display-1">👟</div>
              <h2 className="fw-bold text-primary mt-3">Walk With Confidence</h2>
              <p className="text-secondary mb-0">Premium footwear for everyday life.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
