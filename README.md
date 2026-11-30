# ZAYDA — More Food, Less Waste. (Full-Stack MVP)

Full-stack food-rescue marketplace connecting restaurants, bakeries, cafes, and supermarkets with consumers for **End-of-Day Surplus (`END_OF_DAY_SURPLUS`)** and **Near-Expiry (`NEAR_EXPIRY`)** products.

## Architecture

- **Frontend (`/`)**: React 19 + Vite 6 + React Router 7 (bilingual Arabic `RTL` / English `LTR`), Google Identity Services sign-in, single-merchant Cart & Checkout, Role Dashboards (Customer, Merchant, Admin, Delivery), and Floating ZAYDA AI Assistant — preserving the original ZAYDA landing page at `/`.
- **Backend (`/backend`)**: Node.js + Express + MongoDB/Mongoose, Google ID token verification (`google-auth-library`) + ZAYDA JWT, RBAC, Zod validation, Helmet, explicit CORS, rate limiting, Cloudinary image uploads, Gemini AI with controlled MongoDB function-calling tools, and Swagger/OpenAPI docs at `/api-docs`.

## 1. Local Setup

### Backend
```bash
cd backend
cp .env.example .env
# Fill in MONGODB_URI, GOOGLE_CLIENT_ID, JWT_SECRET, GEMINI_API_KEY, CLOUDINARY_*
npm install
npm run seed   # Optional: populates clearly labeled [DEMO] stores & offers
npm run dev    # Runs on http://localhost:5001 (Swagger at /api-docs)
```

### Frontend
```bash
cp .env.example .env
# Set VITE_API_URL=http://localhost:5001/api and VITE_GOOGLE_CLIENT_ID=<your-google-client-id>
npm install
npm run dev    # Runs on http://localhost:5173
```

## 2. Google Authentication Setup

1. Open [Google Cloud Console](https://console.cloud.google.com/) → **APIs & Services → Credentials**.
2. Create an **OAuth 2.0 Client ID** (Web application).
3. Add Authorized JavaScript origins: `http://localhost:5173` (and your production frontend origin).
4. Put the public Client ID in BOTH:
   - Frontend `.env`: `VITE_GOOGLE_CLIENT_ID=<client-id>`
   - Backend `backend/.env`: `GOOGLE_CLIENT_ID=<client-id>`
5. Optionally set `ADMIN_BOOTSTRAP_EMAILS=your-admin@gmail.com` in `backend/.env` to bootstrap your initial admin account on first Google login.

## 3. Running Automated Integration Tests

The backend test suite runs against an in-memory MongoDB instance (`mongodb-memory-server`) and verifies Google Auth, RBAC, Merchant Approval, Product validation, Atomic Inventory & Overselling prevention, Order lifecycle, Reviews, and ZAYDA AI tools:

```bash
cd backend
npm test
```

## 4. Deploying to Vercel (Multi-Service Project: `app` + `backend`)

This repository is configured with [`vercel.json`](./vercel.json) for Vercel **Services** (`app` Vite frontend at `.` and `backend` Express API at `backend/` with [`backend/index.js`](./backend/index.js)):

- **Zero-Config Demo MVP (No Database or API Keys Required):**
  Push to GitHub and import into Vercel (or run `npx vercel`) with **no environment variables**. When `MONGODB_URI` is unset, `/api` signals `DEMO_NO_DB` and the frontend automatically serves the built-in 6 flagship stores, 14 Egyptian products, demo role sign-in, orders, dashboards, and AI assistant using browser `localStorage`.
- **Full Production Mode (When Ready for Persistent Database & Real Auth):**
  Add these Environment Variables in **Vercel Project Settings → Environment Variables**:
  - **Required:** `MONGODB_URI` (MongoDB Atlas URI) and `JWT_SECRET` (32+ char random secret)
  - **Optional (Demo data on Atlas):** `AUTO_SEED_DEMO=true`, `ENABLE_DEMO_AUTH=true`, `VITE_ENABLE_DEMO_AUTH=true`
  - **Optional (Google OAuth, AI, Uploads):** `GOOGLE_CLIENT_ID` & `VITE_GOOGLE_CLIENT_ID`, `GEMINI_API_KEY`, `CLOUDINARY_*`
