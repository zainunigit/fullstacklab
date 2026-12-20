# SoleStep NestJS backend

NestJS API for the SoleStep shoe-store frontend, now with the **complete NestJS request lifecycle**:
middleware, guards, interceptors, pipes, controllers, services and an exception filter.

## Run locally

1. Install Node.js (LTS).
2. In this folder run `npm install` (delete the old `dist/` folder first if you still have it).
3. Run `npm run start:dev`.
4. API: `http://localhost:3000`. Open the frontend `index.html` in a browser.

Data is in memory only and resets when the server restarts. Optional environment variables:
`PORT` (default 3000), `JWT_SECRET`, `FLOW_LOG=false` (silences the lifecycle log lines).

**Demo admin account:** `admin@solestep.com` / `Admin@123`. New sign-ups are always customers.

## The request lifecycle (what runs, in order)

```
Client request
  1. Middleware        RequestIdMiddleware -> LoggerMiddleware
  2. Guards            RateLimitGuard -> JwtAuthGuard -> RolesGuard -> (route guard: SelfOrAdminGuard)
  3. Interceptors      LoggingInterceptor -> TimeoutInterceptor -> TransformInterceptor   (before handler)
  4. Pipes             AppValidationPipe (DTOs) / ParseIdPipe / CategoryPipe
  5. Controller        receives validated input, calls the service
  6. Service           business logic
  7. Interceptors      run again in reverse order; TransformInterceptor wraps the result
  8. Exception filter  AllExceptionsFilter formats any error thrown at any step above
Response to client
```

Every stage prints a line to the server console, tagged with the request id, so you can watch a request travel through the pipeline:

```
[a1b2c3d4] 1 MIDDLEWARE             POST /orders (ip ::1)
[a1b2c3d4] 2 GUARD                  RateLimitGuard -> ok (3/120)
[a1b2c3d4] 2 GUARD                  JwtAuthGuard -> ok (user #2, customer)
[a1b2c3d4] 2 GUARD                  RolesGuard -> ok (customer)
[a1b2c3d4] 3 INTERCEPTOR (before)   LoggingInterceptor -> about to run OrdersController.createOrder()
[a1b2c3d4] 4 PIPE                   ValidationPipe -> validating body as CreateOrderDto
[a1b2c3d4] 5 CONTROLLER             OrdersController.createOrder()
[a1b2c3d4] 6 SERVICE                OrdersService.createOrder(user #2)
[a1b2c3d4] 7 INTERCEPTOR (after)    LoggingInterceptor -> OrdersController.createOrder() finished in 4ms
[a1b2c3d4] 7 INTERCEPTOR (after)    TransformInterceptor -> wrapping result in standard response
```

If a step throws (wrong password, missing token, validation error...), the later steps are skipped and you see `8 EXCEPTION FILTER` instead.

### Where each piece lives

| Stage | File |
| --- | --- |
| Registration of everything global | `src/app.module.ts` (`configure()` for middleware, `APP_GUARD`, `APP_INTERCEPTOR`, `APP_PIPE`, `APP_FILTER`) |
| Middleware | `src/common/middleware/request-id.middleware.ts`, `logger.middleware.ts` |
| Guards | `src/common/guards/rate-limit.guard.ts`, `jwt-auth.guard.ts`, `roles.guard.ts`, `self-or-admin.guard.ts` |
| Decorators used by the guards | `src/common/decorators/` (`@Public`, `@Roles`, `@RateLimit`, `@CurrentUser`) |
| Interceptors | `src/common/interceptors/logging`, `timeout`, `transform` |
| Pipes | `src/common/pipes/app-validation.pipe.ts`, `parse-id.pipe.ts`, `category.pipe.ts` |
| DTOs (validation rules) | `src/<module>/dto/*.ts` |
| Exception filter | `src/common/filters/all-exceptions.filter.ts` |
| Controllers / services | `src/<module>/*.controller.ts`, `*.service.ts` |

## Standard response format

Success:
```json
{ "success": true, "statusCode": 200, "message": "Request successful", "data": { }, "path": "/products", "timestamp": "..." }
```
Error:
```json
{ "success": false, "statusCode": 400, "error": "Bad Request", "message": "Validation failed",
  "errors": ["rating must not be greater than 5"], "path": "/reviews", "method": "POST",
  "requestId": "a1b2c3d4", "timestamp": "..." }
```

## Routes and who can call them

`Public` = no token. `User` = any logged-in user. `Admin` = admin role only.
Send the token as `Authorization: Bearer <accessToken>` (returned by `POST /auth/login`).

| Route | Access |
| --- | --- |
| `GET /products`, `GET /products/:id`, `GET /products/category/:category` | Public |
| `POST /products`, `PATCH /products/:id`, `DELETE /products/:id` | Admin |
| `GET /reviews`, `GET /reviews/:id` | Public |
| `POST /reviews` | User |
| `PATCH /reviews/:id`, `DELETE /reviews/:id` | Admin |
| `POST /users/register` | Public (10/min) |
| `GET /users` | Admin |
| `GET /users/:id`, `PATCH /users/:id`, `DELETE /users/:id` | Own account or Admin (`SelfOrAdminGuard`) |
| `POST /auth/login` | Public (10/min) |
| `POST /auth/forgot-password`, `POST /auth/reset-password` | Public (5/min) |
| `POST /auth/logout`, `GET /auth/profile` | User |
| `GET /cart`, `GET /cart/summary`, `POST /cart/items`, `PATCH /cart/items/:id`, `DELETE /cart/items/:id`, `DELETE /cart` | User (each user has their own cart) |
| `POST /orders`, `GET /orders`, `GET /orders/:id`, `PATCH /orders/:id`, `DELETE /orders/:id` | User (customers see only their own orders, admins see all) |
| `PATCH /orders/:id/status` | Admin |

Business rules: orders can only be edited while `Pending`; `Shipped`/`Delivered` orders cannot be cancelled;
valid statuses are `Pending, Processing, Shipped, Delivered, Cancelled`.

## Try it with curl

```bash
# 1. Public route
curl http://localhost:3000/products

# 2. Validation pipe rejects bad input (400 with an "errors" list)
curl -X POST http://localhost:3000/users/register -H "Content-Type: application/json" \
  -d '{"fullName":"Ali","email":"not-an-email","password":"123"}'

# 3. Register + login, then save the token
curl -X POST http://localhost:3000/users/register -H "Content-Type: application/json" \
  -d '{"fullName":"Ali Khan","email":"ali@example.com","password":"secret123"}'
curl -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" \
  -d '{"email":"ali@example.com","password":"secret123"}'
TOKEN=<paste accessToken here>

# 4. Guard: no token -> 401
curl http://localhost:3000/cart
# with token -> 200
curl http://localhost:3000/cart -H "Authorization: Bearer $TOKEN"

# 5. Roles guard: a customer creating a product -> 403
curl -X POST http://localhost:3000/products -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"name":"Test","category":"Casual","description":"Test shoe","price":50}'

# 6. Custom pipes
curl http://localhost:3000/products/abc              # ParseIdPipe -> 400
curl http://localhost:3000/products/category/running # CategoryPipe -> normalised to "Running"
curl http://localhost:3000/products/category/socks   # CategoryPipe -> 400

# 7. Logout revokes the token: the same token now gets 401
curl -X POST http://localhost:3000/auth/logout -H "Authorization: Bearer $TOKEN"
curl http://localhost:3000/cart -H "Authorization: Bearer $TOKEN"
```

## Notes

- Passwords are hashed with scrypt (Node's built-in `crypto`); JWTs are signed with `@nestjs/jwt` (1 hour expiry).
- `POST /auth/forgot-password` returns the reset token in the response **only because there is no mail server**
  (disabled when `NODE_ENV=production`). A real app would e-mail it.
- Everything is in memory: no database, no real payment gateway.
