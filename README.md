# SLA Support (Refactored)

This repository contains a simple ticketing system with a Node/Express backend
and a React/Vite frontend styled with Tailwind CSS.  It is intended for local
development; the instructions below explain how to get both parts running.

---

## 🧱 Prerequisites

- [Node.js](https://nodejs.org) **v14 or newer** (LTS recommended)
- [npm](https://www.npmjs.com/) (bundled with Node)
- [MongoDB](https://www.mongodb.com/) running locally or a connection URI

> You can run MongoDB in a container, with Homebrew (`brew tap mongodb/brew && brew install mongodb-community`), or via a cloud provider.

---

## 🔧 Backend Setup

1. **Navigate to the backend directory**:
   ```bash
   cd backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

   This will install the following libraries:
   - `express`, `mongoose`, `cors`, `dotenv`, `bcryptjs`, `jsonwebtoken`
   - `nodemon` (development only)

3. **Create configuration**
   Copy the provided `.env` file or create your own with at least the
   following values:
   ```dotenv
   JWT_SECRET=<long random string>
   MONGODB_URI=mongodb://127.0.0.1:27017/sla_support
   PORT=4000
   NODE_ENV=development
   CORS_ORIGIN=http://localhost:5173,http://localhost:4000
   ```

   You can generate a strong `JWT_SECRET` with:
   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

4. **Run the server**:
   - Development (restarts on change): `npm run dev`
   - Production: `npm start`

   The API will be available at `http://localhost:4000/api` by default.

---

## 🎨 Frontend Setup

1. **Change into the frontend folder**:
   ```bash
   cd ../frontend
   ```

2. **Install dependencies** (React, Vite, Tailwind, etc.):
   ```bash
   npm install
   ```

3. **(Optional) Configure environment**
   A sample `.env` file is included that points at `http://localhost:4000/api`.
   You may override the `VITE_API_URL` variable for a different backend host.

4. **Start the development server**:
   ```bash
   npm run dev
   ```

   Vite will launch a local dev server on `http://localhost:5173` by default.
   Tailwind's classes and React code support hot-reload.

5. **Build for production** (outputs to `dist/`):
   ```bash
   npm run build
   npm run preview   # serve the production build locally
   ```

---

## ✅ Running the full stack

1. Make sure MongoDB is running.
2. Start the backend (see above).
3. Start the frontend in a separate terminal.
4. Open http://localhost:5173 in your browser and log in / register.

If running both servers locally, CORS is pre‑configured; the frontend
automatically queries the backend using `VITE_API_URL`.

---

## 🗂 Project Structure

```
backend/     # Node/Express API
  server.js
  src/
    models/   # Mongoose schemas
    routes/   # API endpoints
    middleware/
    …
frontend/    # React application (Vite + Tailwind)
  src/        # application code
  index.html
  tailwind.config.js
  …
```

---

## 📦 Additional Notes

- The backend stores records in MongoDB using the `sla_support` database.
- User authentication is JWT‑based; set `JWT_SECRET` before registering users.
- The frontend uses `import.meta.env` variables provided by Vite.

Feel free to adapt the scripts, tooling, or configuration to suit your own
environment or deployment workflow.

cd frontend
npm install -D @tailwindcss/forms