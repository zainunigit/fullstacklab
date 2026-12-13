import { useState } from "react";
import { useAuth } from "../state/AuthContext.jsx";
import { useCart } from "../state/CartContext.jsx";
import { categoryIcons, money } from "../utils/format.js";

const SIZES = [8, 9, 10, 11];

export default function ProductCard({ product }) {
  const { isLoggedIn } = useAuth();
  const { addItem } = useCart();
  const [size, setSize] = useState(SIZES[0]);
  const [busy, setBusy] = useState(false);

  async function handleAdd() {
    if (!isLoggedIn) {
      alert("Please log in to add items to your cart.");
      location.hash = "#login";
      return;
    }
    setBusy(true);
    try { await addItem(product.id, size); }
    catch (e) { alert(`Could not add item: ${e.message}`); }
    finally { setBusy(false); }
  }

  return (
    <div className="col-md-6 col-lg-3">
      <div className="card h-100 border-0 shadow-sm">
        <div className="card-body d-flex flex-column">
          <div className="display-4 text-center mb-3">{categoryIcons[product.category] || "👟"}</div>
          <h5 className="card-title">{product.name}</h5>
          <p className="text-muted small mb-2">{product.category}</p>
          <p className="card-text flex-grow-1">{product.description}</p>
          <div className="d-flex justify-content-between align-items-center gap-2">
            <strong className="text-primary">{money(product.price)}</strong>
            <button className="btn btn-primary btn-sm" onClick={handleAdd} disabled={busy}>
              {busy ? "Adding..." : "Add to Cart"}
            </button>
          </div>
          <div className="mt-2">
            <label className="form-label small mb-1" htmlFor={`size-${product.id}`}>Shoe size</label>
            <select id={`size-${product.id}`} className="form-select form-select-sm" value={size} onChange={(e) => setSize(Number(e.target.value))}>
              {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
