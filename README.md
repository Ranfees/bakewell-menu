# Thanal Bakery and Coolbar

Responsive React/Vite customer menu with an Express, MongoDB and Mongoose API. The supplied visual reference remains intact in `reference/thanal-coolbar`.

## Requirements

- Node.js 20 or newer
- MongoDB local instance or Atlas database
- Cloudinary account for product image uploads

## Setup

1. Copy `backend/.env.example` to `backend/.env` and configure MongoDB, a long random `JWT_SECRET`, admin username/password, and Cloudinary credentials.
2. Install and start the API:

   ```sh
   cd backend
   npm install
   npm run seed-admin
   npm run dev
   ```

3. In another terminal, start the customer/admin UI:

   ```sh
   cd frontend
   npm install
   npm run dev
   ```

The Vite UI runs at `http://localhost:5173`, and the API at `http://localhost:5000`. Set `CLIENT_ORIGIN` to the UI origin. For a production frontend build, run `npm run build` from `frontend`. Set `VITE_API_URL` to the deployed API base ending in `/api` if frontend and API use different hosts; configure `CLIENT_ORIGIN` and HTTPS cookie settings accordingly.

## Admin and media

Create or update the first staff account with `npm run seed-admin`; the script reads `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `JWT_SECRET`, and `MONGODB_URI`. No account password or signing secret is stored in source. Configure all three Cloudinary credentials to enable uploads. Product image files are uploaded to the `thanal-menu` Cloudinary folder.

## Deployment

Deploy the frontend as a static Vite site and the backend as a Node service. Provision MongoDB and Cloudinary, set the environment variables from `.env.example`, set `NODE_ENV=production`, and serve over HTTPS. Set the backend `CLIENT_ORIGIN` to the exact frontend origin. Do not commit `.env` files.

## API

- `GET /api/menu` public categories and products
- `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`
- Protected `/api/admin/stats`, `/products`, `/categories`, and `/upload` endpoints

Category deletion returns `409` while products still reference that category so staff can reassign them first.
