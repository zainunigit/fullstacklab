import { useAuth } from "../state/AuthContext.jsx";
import { useCart } from "../state/CartContext.jsx";
import { money } from "../utils/format.js";

export default function CartSummary() {
  const { isLoggedIn } = useAuth();
  const { subtotal, shipping, total, clearCart } = useCart();

  return (
    <div className="card border-0 shadow-sm">
      <div className="card-body p-4">
        <h4 className="fw-bold mb-4">Cart Summary</h4>
        <div className="d-flex justify-content-between mb-3"><span>Subtotal</span><strong>{money(subtotal)}</strong></div>
        <div className="d-flex justify-content-between mb-3"><span>Shipping</span><strong>{money(shipping)}</strong></div>
        <hr />
        <div className="d-flex justify-content-between mb-4"><strong>Total</strong><strong className="text-primary">{money(total)}</strong></div>
        <a href="#checkout" className="btn btn-primary w-100 mb-2">Proceed to Checkout</a>
        <button className="btn btn-outline-danger w-100" type="button"
          onClick={() => (isLoggedIn ? clearCart().catch((e) => alert(e.message)) : alert("Please log in first."))}>
          Clear Cart
        </button>
      </div>
    </div>
  );
}
