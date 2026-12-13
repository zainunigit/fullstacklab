import { useAuth } from "../state/AuthContext.jsx";
import { useCart } from "../state/CartContext.jsx";
import CartItem from "./CartItem.jsx";
import CartSummary from "./CartSummary.jsx";

export default function CartSection() {
  const { isLoggedIn } = useAuth();
  const { items, notice, error } = useCart();

  return (
    <section id="cart" className="py-5">
      <div className="container">
        <div className="text-center mb-5">
          <span className="text-primary fw-bold">SHOPPING CART</span>
          <h2 className="fw-bold mt-2">Your Cart</h2>
        </div>
        {(notice || error) && (
          <div className={`text-center mb-3 ${error ? "text-danger" : "text-secondary"}`} aria-live="polite">{error || notice}</div>
        )}
        <div className="row g-4">
          <div className="col-lg-8">
            {!isLoggedIn ? (
              <div className="alert alert-light border">Please <a href="#login">log in</a> to see your cart and add shoes to it.</div>
            ) : items.length === 0 ? (
              <div className="alert alert-light border">Your cart is empty. Add a pair of shoes to get started.</div>
            ) : (
              items.map((item) => <CartItem key={item.id} item={item} />)
            )}
          </div>
          <div className="col-lg-4"><CartSummary /></div>
        </div>
      </div>
    </section>
  );
}
