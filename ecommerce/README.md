# E-Commerce Web Application

A full-stack online store with product catalog, cart, checkout, and
role-based access control (Admin/User).

**This zip comes pre-installed** — `node_modules` and `.env` files are
already set up in both `backend/` and `frontend/`. You do NOT need to run
`npm install`. You only need **Node.js** installed on your computer (see
"Prerequisites" below).

**Stack**
- **Frontend:** React (Vite) + Tailwind CSS + React Router
- **Backend:** Node.js + Express + JWT auth + bcrypt
- **Database:** JSON file storage (`backend/data/`) — zero setup required.
  Swap for MySQL/PostgreSQL/MongoDB later once comfortable (see bottom of
  this file).

**Features**
- ✅ Product catalog with search & category filtering
- ✅ Add to cart, update quantities, remove items
- ✅ Checkout flow that creates an order and deducts stock
- ✅ User login and role-based access (Admin / User)
- ✅ Admin dashboard: create/edit/delete products, view & update all orders
- ✅ Order history for each customer
- ✅ Responsive design (mobile + desktop)

---

## Prerequisites

You need **Node.js** installed on your computer (this can't be bundled in
a zip — it's a system program, not a project file).
1. Go to **nodejs.org**
2. Download the **LTS** version for your OS ("Prebuilt Installer", not Docker)
3. Run the installer with default options
4. Restart VS Code (or your terminal) afterward
5. Verify with `node -v` and `npm -v` in a terminal

---

## How to Run This in VS Code

### 1. Open the project
Unzip the file, then in VS Code: **File → Open Folder…** and select the
`ecommerce` folder (the one containing `backend/` and `frontend/` directly
inside it — not a folder that wraps it further).

### 2. Start the backend
Open a terminal (`` Ctrl+` ``):
```bash
cd backend
npm start
```
You should see:
```
Server running on http://localhost:5002
```
(Uses `npm start` instead of `npm run dev`/nodemon, since nodemon's shortcut
files can behave inconsistently across operating systems when pre-installed.
`npm start` runs the same server directly with plain Node — just without
auto-restart on file changes.)

### 3. Start the frontend
Open a **second terminal** (split terminal icon, or `` Ctrl+Shift+` ``):
```bash
cd frontend
npm run dev
```
You should see a local URL, typically:
```
Local:   http://localhost:5174/
```

### 4. Use the app
Open `http://localhost:5174` in your browser.

**Log in as the pre-seeded admin:**
- Email: `admin@example.com`
- Password: `admin123`

As admin, click **Admin** in the top nav to add/edit/delete products and
manage order statuses.

**Or sign up as a regular shopper** via the "Sign up" link — browse
products, add to cart, and check out. Then view your purchases under
**My Orders**.

---

## Project Structure

```
ecommerce/
├── backend/
│   ├── data/               # JSON "database" files (products, users, orders)
│   ├── middleware/
│   │   ├── auth.js         # verifies JWT
│   │   └── admin.js        # blocks non-admins from protected routes
│   ├── routes/
│   │   ├── auth.js         # register/login
│   │   ├── products.js     # public catalog + admin CRUD
│   │   ├── cart.js         # per-user cart operations
│   │   └── orders.js       # checkout, order history, admin order management
│   ├── utils/db.js         # JSON file read/write + seed data
│   └── server.js
└── frontend/
    └── src/
        ├── pages/            # Products, Cart, Orders, Login, Register
        ├── pages/admin/      # AdminProducts, AdminOrders
        ├── components/       # Navbar, ProductCard
        ├── context/          # AuthContext, CartContext
        └── App.jsx
```

---

## How It Works (for learning)

- **Auth & roles:** On register, a user gets `role: "user"` by default.
  The seeded admin account (`admin@example.com`) has `role: "admin"`. The
  JWT issued at login/register embeds this role, and
  `backend/middleware/admin.js` checks it on every product-management and
  order-management route.
- **Cart:** Stored server-side per user (inside `users.json`), so it
  persists across browser sessions/devices — not just in the browser.
- **Checkout:** `POST /api/orders/checkout` validates stock for every cart
  item, deducts it, creates an order record, and empties the cart — all in
  one transaction-like flow.
- **Product catalog:** Public `GET /api/products` supports `?search=` and
  `?category=` query params for filtering, used by the search bar and
  category dropdown in the UI.

---

## Ports Used
- Backend: `http://localhost:5002`
- Frontend: `http://localhost:5174`

(These are set slightly differently from other example projects so you can
run multiple sample apps side-by-side without port conflicts.)

---

## Next Steps / Extending This Project
- Swap the JSON file storage for **MongoDB** (via Mongoose) or
  **PostgreSQL/MySQL** (via Prisma or Sequelize) — `utils/db.js` is
  intentionally small so it's a clean seam to replace.
- Add payment integration (e.g. Stripe test mode).
- Add product reviews/ratings.
- Add image upload for products instead of URL-only.
- Deploy: frontend to Vercel/Netlify, backend to Render/Railway.
