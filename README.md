# Expense Tracker

A full-stack expense tracking application with React frontend and Express backend using Supabase for data persistence.

## Features

- Add, view, edit, and delete expenses
- Categorize expenses (Food, Transport, Entertainment, Shopping, Bills, Other)
- Track total spending
- Responsive UI
- RESTful API with OpenAPI documentation

## Tech Stack

- **Frontend**: React + Vite
- **Backend**: Express.js
- **Database**: Supabase (PostgreSQL)
- **API Documentation**: Swagger UI / OpenAPI 3.0

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account

### Installation

1. Clone the repository
2. Install dependencies for both backend and frontend:

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
```

### Database Setup

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Go to the SQL Editor in Supabase dashboard
3. Copy and run the contents of [`backend/supabase/schema.sql`](backend/supabase/schema.sql)
4. Copy `.env.example` to `.env` and fill in your Supabase credentials:

```bash
cp .env.example .env
```

Set the following variables in `.env`:
- `SUPABASE_URL` - Your Supabase project URL
- `SUPABASE_ANON_KEY` - Your anon/public key
- `SUPABASE_SERVICE_ROLE_KEY` - (Optional) Service role key for admin operations

### Running the Application

**Backend only:**
```bash
cd backend
npm start
```

**Frontend only:**
```bash
cd frontend
npm run dev
```

**Both (from root):**
```bash
npm run dev       # Backend on port 3000
npm run frontend:dev  # Frontend on port 5173
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:3000
- API Docs: http://localhost:3000/api-docs

## Project Structure

```
expense-tracker/
├── backend/
│   ├── src/
│   │   ├── app.js           # Express app setup
│   │   ├── server.js        # HTTP server entry point
│   │   ├── openapi.js       # OpenAPI 3.0 spec
│   │   ├── controllers/     # Request handlers
│   │   │   ├── expenseController.js
│   │   │   ├── healthController.js
│   │   │   └── ...
│   │   ├── models/          # Data models
│   │   │   └── expenseModel.js
│   │   ├── routes/          # Express routers
│   │   │   ├── index.js
│   │   │   └── expenses.js
│   │   ├── middleware/      # Custom middleware
│   │   │   ├── errorHandler.js
│   │   │   └── notFound.js
│   │   └── lib/             # Utility libraries
│   │       ├── helpers.js
│   │       └── swagger-ui-html.js
│   ├── package.json
│   └── supabase/
│       └── schema.sql       # Database schema
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── pages/
│   │   │   └── HomePage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   └── ...
│   ├── package.json
│   └── vite.config.js
├── .env                     # Environment variables (not committed)
├── .gitignore
└── package.json             # Root package.json
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/expenses` | List all expenses |
| GET | `/api/expenses/:id` | Get a single expense |
| POST | `/api/expenses` | Create a new expense |
| PUT | `/api/expenses/:id` | Update an expense |
| DELETE | `/api/expenses/:id` | Delete an expense |
| GET | `/api/expenses/summary` | Get expense summary |
| GET | `/health` | Health check |
| GET | `/api-docs` | Swagger UI |
| GET | `/openapi.json` | OpenAPI spec |

## Development Notes

- The backend uses mock data if Supabase is not configured
- Environment variables are loaded from `.env` files
- API requests include user ID via `X-User-Id` header (for development)
- The frontend proxies API requests to the backend during development

## License

ISC
