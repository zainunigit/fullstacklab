import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import { useAuth } from "../state/AuthContext.jsx";
import { useCart } from "../state/CartContext.jsx";
import { money } from "../utils/format.js";
import FormMessage from "./FormMessage.jsx";

const blank = { firstName: "", lastName: "", email: "", address: "", city: "", postalCode: "", paymentMethod: "Cash on Delivery" };

export default function CheckoutSection() {
  const { user, isLoggedIn } = useAuth();
  const { items, subtotal, shipping, total, refresh } = useCart();
  const [form, setForm] = useState(blank);
  const [message, setMessage] = useState(null);
  const [order, setOrder] = useState(null);
  const [lookup, setLookup] = useState("");

  // Pre-fill name + email from the logged-in user.
  useEffect(() => {
    if (!user) return;
    const [first, ...rest] = user.fullName.split(" ");
    setForm((f) => ({ ...f, email: f.email || user.email, firstName: f.firstName || first || "", lastName: f.lastName || rest.join(" ") }));
  }, [user]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    if (!isLoggedIn) return setMessage({ ok: false, text: "Please log in before placing an order." });
    if (items.length === 0) return setMessage({ ok: false, text: "Your cart is empty. Add a product before placing an order." });
    try {
      const payload = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()]));
      const created = await api("/orders", { method: "POST", body: JSON.stringify(payload) });
      setMessage({ ok: true, text: `Order #${created.id} placed successfully.` });
      setOrder(created);
      setLookup("");
      setForm(blank);
      await refresh();
    } catch (err) {
      setMessage({ ok: false, text: `Could not place order: ${err.message}` });
    }
  }

  async function trackOrder() {
    try {
      const o = await api(`/orders/${order.id}`);
      setLookup(`Backend order #${o.id} — ${o.status} — Total ${money(o.total)}`);
    } catch (err) {
      setLookup(err.message);
    }
  }

  return (
    <section id="checkout" className="bg-white py-5">
      <div className="container">
        <div className="text-center mb-5">
          <span className="text-primary fw-bold">CHECKOUT</span>
          <h2 className="fw-bold mt-2">Complete Your Order</h2>
        </div>
        <div className="row g-4">
          <div className="col-lg-7">
            <div className="card border-0 shadow-sm"><div className="card-body p-4">
              <h4 className="fw-bold mb-4">Shipping Information</h4>
              <form onSubmit={handleSubmit}>
                <div className="row g-3">
                  <div className="col-md-6"><label className="form-label" htmlFor="checkout-first">First Name</label>
                    <input id="checkout-first" className="form-control" required value={form.firstName} onChange={set("firstName")} /></div>
                  <div className="col-md-6"><label className="form-label" htmlFor="checkout-last">Last Name</label>
                    <input id="checkout-last" className="form-control" required value={form.lastName} onChange={set("lastName")} /></div>
                  <div className="col-12"><label className="form-label" htmlFor="checkout-email">Email</label>
                    <input id="checkout-email" type="email" className="form-control" required value={form.email} onChange={set("email")} /></div>
                  <div className="col-12"><label className="form-label" htmlFor="checkout-address">Address</label>
                    <input id="checkout-address" className="form-control" required value={form.address} onChange={set("address")} /></div>
                  <div className="col-md-6"><label className="form-label" htmlFor="checkout-city">City</label>
                    <input id="checkout-city" className="form-control" required value={form.city} onChange={set("city")} /></div>
                  <div className="col-md-6"><label className="form-label" htmlFor="checkout-postal">Postal Code</label>
                    <input id="checkout-postal" className="form-control" required value={form.postalCode} onChange={set("postalCode")} /></div>
                  <div className="col-12"><label className="form-label" htmlFor="checkout-payment">Payment Method</label>
                    <select id="checkout-payment" className="form-select" value={form.paymentMethod} onChange={set("paymentMethod")}>
                      <option>Cash on Delivery</option>
                      <option>Credit / Debit Card</option>
                      <option>Bank Transfer</option>
                    </select></div>
                  <div className="col-12"><button type="submit" className="btn btn-primary btn-lg w-100">Place Order</button></div>
                </div>
                <FormMessage message={message} />
              </form>
            </div></div>
          </div>

          <div className="col-lg-5">
            <div className="card border-0 shadow-sm"><div className="card-body p-4">
              <h4 className="fw-bold mb-4">Order Summary</h4>
              {items.length === 0 ? <p className="text-secondary">Your cart is empty.</p> : items.map((item) => (
                <div key={item.id} className="d-flex justify-content-between mb-3 gap-2">
                  <span>{item.name} × {item.quantity}</span><span>{money(item.price * item.quantity)}</span>
                </div>
              ))}
              <hr />
              <div className="d-flex justify-content-between mb-2"><span>Subtotal</span><span>{money(subtotal)}</span></div>
              <div className="d-flex justify-content-between mb-2"><span>Shipping</span><span>{money(shipping)}</span></div>
              <div className="d-flex justify-content-between"><h5 className="fw-bold">Total</h5><h5 className="fw-bold text-primary">{money(total)}</h5></div>
            </div></div>
          </div>
        </div>

        {order && (
          <div className="alert alert-success mt-4">
            <h5 className="alert-heading">Thank you for your order!</h5>
            <p className="mb-2">Your order number is <strong>#{order.id}</strong>. Status: {order.status}.</p>
            <button type="button" className="btn btn-outline-success btn-sm" onClick={trackOrder}>Retrieve this order from backend</button>
            <div className="mt-2 small">{lookup}</div>
          </div>
        )}
      </div>
    </section>
  );
}
