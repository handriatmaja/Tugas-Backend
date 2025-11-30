# Express + Prisma + Zod + Pino Example

Features:
- Express backend with CRUD endpoints for `users` and `products`
- Prisma ORM (SQLite datasource)
- Input validation with Zod
- Helmet for secure headers
- CORS restricted via `ALLOWED_ORIGINS` env var
- express-rate-limit on `/api` routes
- Pino structured logging
- Graceful shutdown disconnecting Prisma

Quick start:

1. Install dependencies

```powershell
cd <project-folder>
npm install
```

2. Generate Prisma client and run migration (creates `dev.db`)

```powershell
npm run prisma:generate
npm run prisma:migrate
```

3. Run in dev mode

```powershell
npm run dev
```

Environment variables are read from `.env`. Example values are already in `.env`.

API endpoints (JSON):
- `GET /api/users` - list users
- `GET /api/users/:id` - get user
- `POST /api/users` - create user: `{ name, email }`
- `PUT /api/users/:id` - update user
- `DELETE /api/users/:id` - delete user

- `GET /api/products` - list products
- `GET /api/products/:id` - get product
- `POST /api/products` - create product: `{ name, description?, price }`
- `PUT /api/products/:id` - update product
- `DELETE /api/products/:id` - delete product

Notes:
- This project uses SQLite for simplicity; change `DATABASE_URL` to use Postgres/MySQL in production.
- Adjust `ALLOWED_ORIGINS` in `.env` to allow your frontend origins (comma-separated).
