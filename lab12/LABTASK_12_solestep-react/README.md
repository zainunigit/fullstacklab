# SoleStep — React + NestJS + PostgreSQL

A full-stack shoe store. The React/Vite storefront talks to the existing NestJS REST API; product, account, cart, order, and review data are stored by the backend in PostgreSQL.

## Requirements

- Node.js 20 or newer and npm
- PostgreSQL 14 or newer

## 1. Configure PostgreSQL

Create a database named `solestep_db` (or choose another name and update the backend environment file).

```sql
CREATE DATABASE solestep_db;
```

Copy `solestep-backend/solestep-backend/.env.example` to `solestep-backend/solestep-backend/.env` and set your PostgreSQL username/password and a private `JWT_SECRET`.

## 2. Install, migrate, and seed the backend

Open a terminal in `solestep-backend/solestep-backend`:

```bash
npm install
npm run db:check
npm run db:migrate
npm run db:seed
npm run start:dev
```

The API starts at `http://localhost:3000`.

Demo accounts created by the seed (unless overridden in `.env`):

| Role | Email | Password |
|---|---|---|
| Admin | `admin@solestep.com` | `Admin@123` |
| Customer | `customer@solestep.com` | `Customer@123` |

Change the demo passwords in `.env` before seeding a non-disposable database. The seed is idempotent: it adds missing demo records and does not overwrite existing users, products, or orders.

## 3. Start the React frontend

In a second terminal, from the project root:

```bash
npm install
cp .env.example .env
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`). If the backend runs on another host/port, set `VITE_API_URL` in the root `.env` and restart Vite.

For a production frontend build:

```bash
npm run build
npm run preview
```

## Store features

### Customer
- Browse products loaded from PostgreSQL-backed API; filter by category and search by name/description.
- Register, sign in, sign out, and restore the saved login session.
- Add shoes to the server-side cart with shoe size; change quantities and remove/clear items.
- Checkout with delivery details and supported payment method; order totals are calculated by the backend.
- View order history and cancel eligible pending/processing orders.
- Read reviews and post a review when signed in.

### Admin
- Sign in with an admin account.
- Add, edit, and delete products.
- View all orders and update order statuses.
- Delete reviews.

Admin-only operations are enforced by the NestJS backend; hiding admin controls in the UI is not the security boundary.

## API integration

The frontend uses the backend routes already present in this project:

- `GET /products`, `GET /products/category/:category`, `POST /products`, `PATCH /products/:id`, `DELETE /products/:id`
- `POST /users/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/profile`
- `GET /cart`, `POST /cart/items`, `PATCH /cart/items/:id`, `DELETE /cart/items/:id`, `DELETE /cart`
- `POST /orders`, `GET /orders`, `DELETE /orders/:id`, `PATCH /orders/:id/status`
- `GET /reviews`, `POST /reviews`, `DELETE /reviews/:id`

The backend returns response envelopes which the frontend API client unwraps. JWTs are sent as Bearer tokens for protected endpoints.

## Notes

- The backend is not replaced with browser storage or mock data. Cart, products, reviews, accounts, and orders use the PostgreSQL-backed API.
- Product artwork is decorative UI artwork; the current product schema does not include image URLs or image uploads.
- Password recovery endpoints exist in the backend, but delivery of reset tokens by email is not configured. The backend intentionally exposes a reset token only in development mode for demonstration.
- Payment method selection records the selected method on the order. This project does not integrate a payment gateway or charge cards.
