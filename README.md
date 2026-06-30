# Modern E-commerce Platform

A production-ready full-stack e-commerce platform built with React, Vite, Tailwind CSS, Node.js, Express, MongoDB, JWT, Cloudinary, Razorpay and Cash on Delivery.

## Features

- Customer auth with JWT and bcrypt
- Product catalog, search, category filters and product details
- Context-based cart and checkout
- Razorpay online payment plus Cash on Delivery
- Order history and order detail pages
- Admin dashboard for products and orders
- Cloudinary image upload for product media
- Role-based API protection
- Security middleware, validation, centralized error handling
- Vercel frontend config and Render backend config

## Project Structure

```text
backend/
  src/
    config/        MongoDB, Cloudinary, Razorpay
    controllers/   Route handlers
    middleware/    Auth, errors, upload
    models/        Mongoose schemas
    routes/        API routes
    utils/         Helpers
frontend/
  src/
    api/           Axios client
    components/    Reusable UI
    context/       Auth and cart providers
    pages/         Customer and admin screens
```

## Local Setup

1. Install dependencies:

```bash
npm run install:all
```

2. Create backend environment:

```bash
cp backend/.env.example backend/.env
```

3. Create frontend environment:

```bash
cp frontend/.env.example frontend/.env
```

4. Start development servers:

```bash
npm run dev
```

Frontend runs on `http://localhost:5173`; backend runs on `http://localhost:5000`.

## Default Admin

Create an account through the UI, then update that user's `role` to `admin` in MongoDB Atlas for first-time access.

## Deployment

- Frontend: import `frontend` into Vercel and set `VITE_API_URL` and `VITE_RAZORPAY_KEY_ID`.
- Backend: import the repo into Render using `render.yaml`, set all backend environment variables.
- Database: use MongoDB Atlas and set `MONGO_URI`.

