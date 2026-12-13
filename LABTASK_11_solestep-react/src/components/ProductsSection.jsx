import { useState } from "react";
import { useFetch } from "../hooks/useFetch.js";
import CategoryFilter from "./CategoryFilter.jsx";
import ProductCard from "./ProductCard.jsx";

export default function ProductsSection() {
  const [category, setCategory] = useState("");
  const path = category ? `/products/category/${encodeURIComponent(category)}` : "/products";
  const { data: products, loading, error } = useFetch(path);

  return (
    <section id="products" className="py-5">
      <div className="container">
        <div className="text-center mb-4">
          <span className="text-primary fw-bold">OUR COLLECTION</span>
          <h2 className="fw-bold mt-2">Explore Our Shoes</h2>
          <p className="text-secondary">Choose your next pair from the SoleStep collection.</p>
        </div>

        <CategoryFilter value={category} onChange={setCategory} />

        {loading && <div className="text-center text-secondary py-3">Loading products...</div>}
        {error && <div className="text-center text-danger py-3">Could not load products: {error}. Check that the backend is running.</div>}
        {!loading && !error && products.length === 0 && (
          <div className="text-center text-secondary py-3">No products found in this category.</div>
        )}

        <div className="row g-4">
          {!loading && products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </div>
    </section>
  );
}
