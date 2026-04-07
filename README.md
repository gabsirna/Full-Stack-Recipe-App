# Recipe App

A full-stack recipe sharing application built with React, Node.js/Express, and PostgreSQL.

## Tech Stack

- **Frontend**: React 18, Vite, React Router v6, Axios, TailwindCSS, react-hook-form
- **Backend**: Node.js, Express 4, JWT auth, Multer (image uploads)
- **Database**: PostgreSQL (via `pg` pool connections)

## Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [PostgreSQL](https://www.postgresql.org/) v14+

## Setup

### 1. Install dependencies

```bash
# Root (dev tooling)
npm install

# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 2. Configure environment

```bash
# Copy the example and fill in your values
cp .env.example server/.env
```

Edit `server/.env`:

```
DATABASE_URL=postgresql://your_user:your_password@localhost:5432/recipe_app
JWT_SECRET=a_long_random_secret_string
PORT=5000
```

### 3. Set up the database

Create the database, then run the schema:

```bash
createdb recipe_app
psql -d recipe_app -f server/db/schema.sql
```

Or using psql directly:

```sql
CREATE DATABASE recipe_app;
\c recipe_app
\i server/db/schema.sql
```

### 4. Run the app

From the project root:

```bash
npm run dev
```

This starts both the backend (port 5000) and the Vite dev server (port 5173) concurrently.

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Project Structure

```
/
├── client/                  # React frontend (Vite)
│   └── src/
│       ├── components/      # Navbar, RecipeCard, RecipeForm, ProtectedRoute
│       ├── context/         # AuthContext (JWT + localStorage)
│       ├── hooks/           # useDebounce
│       └── pages/           # Home, RecipeDetail, Create, Edit, Login, Register, Profile
├── server/                  # Express backend
│   ├── db/
│   │   ├── pool.js          # PostgreSQL connection pool
│   │   └── schema.sql       # Database schema
│   ├── middleware/
│   │   └── authMiddleware.js # JWT verification
│   ├── routes/
│   │   ├── auth.js          # POST /api/auth/register, /api/auth/login
│   │   ├── recipes.js       # CRUD /api/recipes
│   │   └── users.js         # GET /api/users/me, /api/users/me/recipes
│   ├── uploads/             # Uploaded images (gitignored)
│   └── server.js            # Express app entry point
├── .env.example
└── package.json             # Root scripts (concurrently)
```

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | No | Register new user |
| POST | `/api/auth/login` | No | Login, returns JWT |
| GET | `/api/recipes` | No | List recipes (`?search=`, `?category=`, `?vegetarian=true`) |
| GET | `/api/recipes/:id` | No | Get single recipe |
| POST | `/api/recipes` | Yes | Create recipe (multipart/form-data) |
| PUT | `/api/recipes/:id` | Yes | Update recipe (owner only) |
| DELETE | `/api/recipes/:id` | Yes | Delete recipe (owner only) |
| GET | `/api/users/me` | Yes | Current user profile |
| GET | `/api/users/me/recipes` | Yes | Current user's recipes |

## Features

- JWT authentication stored in localStorage
- Debounced search (300ms) with category and vegetarian filters
- Image upload with preview (JPEG, PNG, WebP — max 5MB)
- Responsive grid: 1 column mobile → 3 columns desktop
- Protected routes redirect to login
- Owner-only edit/delete controls on recipe detail page
- Animated skeleton loaders
