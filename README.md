# Angel CineWorld

A movie ticket booking app: browse movies, pick a showtime and seats, book and cancel tickets, and manage the catalog from an admin panel.

Built with React, Vite, Tailwind CSS and Clerk on the front end, and Express, MongoDB and Razorpay on the back end.

## Quick start (no backend)

By default the app runs entirely in the browser. You only need Node.js, a [Clerk](https://dashboard.clerk.com) publishable key and an internet connection.

```bash
cd client
npm install
echo "VITE_CLERK_PUBLISHABLE_KEY=pk_test_your_key" > .env   # skip if client/.env already exists
npm run dev
```

In this mode, `client/src/Lib/mockApi.js` answers all `/api/...` requests:

- Seed movies and bookings come from `client/src/assets/assets.js`.
- Changes are saved in the browser's localStorage. Delete the `mockDb` key to reset.
- "Pay Now" confirms the booking directly. No payment is taken and no email is sent.
- Admin panel: open `/admin/login`, username `admin`, password `admin`, OTP `123456`.
- All seed movies are already released, so the Releases page is empty.

This mode is for demos and development only. Do not use it to sell real tickets.

## Running with the backend

1. Remove the `./Lib/mockApi.js` import from `client/src/main.jsx`.
2. Add these to `client/.env`:

   | Variable | Value |
   | --- | --- |
   | `VITE_API_BASE_URL` | Server address, e.g. `http://localhost:5001` |
   | `VITE_RAZORPAY_KEY_ID` | Same as `RAZORPAY_KEY_ID` on the server |

3. Create `server/.env`:

   | Variable | Value |
   | --- | --- |
   | `PORT` | e.g. `5001` (macOS AirPlay occupies 5000) |
   | `MONGO_URI` | MongoDB connection string |
   | `CLERK_SECRET_KEY` | From the Clerk dashboard |
   | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | From the Razorpay dashboard |
   | `EMAIL_USER`, `EMAIL_PASS` | Gmail address and app password, for OTP and booking emails |
   | `ADMIN_USER`, `ADMIN_PASS` | Admin login |
   | `ADMIN_EMAIL` | Receives the admin OTP |

   Set all three `ADMIN_*` values. The server falls back to built-in defaults if they are missing.

4. Start the server, then the client in a second terminal:

   ```bash
   cd server && npm install && npm start
   ```

   ```bash
   cd client && npm run dev
   ```

To load sample movies into the database, run `node seed.js` inside `server`. **It deletes all existing movies first.**

## Project structure

```
client/          React app
  src/Pages/       Routes
  src/Components/  Shared and admin components
  src/Lib/         Helpers and the mock API
  src/assets/      Images and seed data
server/          Express API
  routes/          movies, payment, admin, upload
  models/          Mongoose schemas
```

## Client scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run preview` | Serve the production build |
| `npm run lint` | Run ESLint |
