import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import ProductsSection from "./components/ProductsSection.jsx";
import ReviewsSection from "./components/ReviewsSection.jsx";
import SignupForm from "./components/SignupForm.jsx";
import LoginForm from "./components/LoginForm.jsx";
import CartSection from "./components/CartSection.jsx";
import CheckoutSection from "./components/CheckoutSection.jsx";
import Footer from "./components/Footer.jsx";

export default function App() {
  return (
    <>
      <Navbar />
      <Hero />
      <ProductsSection />
      <ReviewsSection />
      <SignupForm />
      <LoginForm />
      <CartSection />
      <CheckoutSection />
      <Footer />
    </>
  );
}
