# SoleStep – React frontend

React (Vite) version of the LABTASK_8 frontend. Talks to the NestJS backend in `solestep-backend`.

## Run
```bash
# 1. backend (port 3000)
cd solestep-backend/solestep-backend && npm install && npm run start:dev

# 2. frontend (port 5173)
cd solestep-react && npm install && npm run dev
```
Set `VITE_API_URL` (see `.env.example`) if the backend is not on http://localhost:3000.

## Structure
- `src/components/` – UI split into components (Navbar, Hero, ProductsSection → CategoryFilter + ProductCard, ReviewsSection → ReviewCard + ReviewForm, SignupForm, LoginForm → PasswordRecovery, CartSection → CartItem + CartSummary, CheckoutSection, Footer, FormMessage)
- `src/state/AuthContext.jsx` – global auth state (`useReducer`: LOGIN / UPDATE_USER / LOGOUT) + `login`, `logout`, session restore
- `src/state/CartContext.jsx` – global cart state (`useReducer`: LOAD_START / LOAD_SUCCESS / LOAD_ERROR / NOTICE / RESET) + `addItem`, `updateQuantity`, `removeItem`, `clearCart`; reloads automatically when the user logs in/out
- `src/hooks/useFetch.js` – reusable data-loading hook (products, reviews)
- `src/api/client.js` – fetch wrapper (Bearer token, envelope unwrapping, 401 → logout)
- Local UI state (`useState`): forms, selected category, shoe size, quantity input
