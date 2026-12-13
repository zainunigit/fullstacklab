import { useEffect, useState } from "react";
import { useCart } from "../state/CartContext.jsx";
import { categoryIcons, money } from "../utils/format.js";

export default function CartItem({ item }) {
  const { updateQuantity, removeItem } = useCart();
  const [qty, setQty] = useState(item.quantity);

  useEffect(() => setQty(item.quantity), [item.quantity]);

  async function commitQuantity() {
    const q = Number(qty);
    if (q === item.quantity) return;
    if (!Number.isInteger(q) || q < 1 || q > 20) {
      alert("Quantity must be a whole number between 1 and 20.");
      setQty(item.quantity);
      return;
    }
    try { await updateQuantity(item.id, q); } catch (e) { alert(e.message); setQty(item.quantity); }
  }

  return (
    <div className="card border-0 shadow-sm mb-3">
      <div className="card-body">
        <div className="row align-items-center g-3">
          <div className="col-md-1"><span className="fs-2">{categoryIcons[item.category] || "👟"}</span></div>
          <div className="col-md-4">
            <h5 className="fw-bold mb-1">{item.name}</h5>
            <p className="text-primary fw-bold mb-0">{money(item.price)}</p>
            <small className="text-secondary">Size: {item.size ?? "Not selected"}</small>
          </div>
          <div className="col-md-3">
            <label className="form-label small" htmlFor={`qty-${item.id}`}>Quantity</label>
            <input id={`qty-${item.id}`} className="form-control" type="number" min="1" max="20" step="1" value={qty}
              onChange={(e) => setQty(e.target.value)} onBlur={commitQuantity}
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} />
          </div>
          <div className="col-md-2 fw-bold">{money(item.price * item.quantity)}</div>
          <div className="col-md-2">
            <button className="btn btn-outline-danger btn-sm" onClick={() => removeItem(item.id).catch((e) => alert(e.message))}>Remove</button>
          </div>
        </div>
      </div>
    </div>
  );
}
