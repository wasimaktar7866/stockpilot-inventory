# StockPilot

A portfolio-ready inventory and sales management app built with Django REST Framework and React. It demonstrates Python API development, relational data modeling, token authentication, stock validation, and a practical dashboard.

## Features

- Token-authenticated API and protected dashboard
- Product and supplier CRUD through the Django REST API
- Record sales with server-side stock checks and automatic stock deduction
- Dashboard metrics for product count, stock value, low-stock items, and recent sales
- Searchable, sortable product API; Django admin for managing users and data
- Focused backend tests for inventory and sale behavior

## Stack

- Python 3.10+, Django 5.2, Django REST Framework, SQLite for local development
- React, Vite, and plain CSS

## Run locally

### 1. Start the API

```bash
cd backend
python -m venv .venv
# Windows: .venv\\Scripts\\activate
source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

The API is at `http://127.0.0.1:8000/api/`. Create a login token with `POST /api/auth/token/` using JSON `{"username":"...","password":"..."}`. The React app uses this endpoint to sign in.

### 2. Start the dashboard

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`). Sign in with the Django superuser or another Django user.

## API overview

All endpoints except the admin and token endpoint require `Authorization: Token <key>`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/token/` | Obtain an auth token |
| `GET/POST` | `/api/products/` | List or create products |
| `GET/PATCH/DELETE` | `/api/products/{id}/` | Read or manage a product |
| `GET/POST` | `/api/suppliers/` | List or create suppliers |
| `GET/PATCH/DELETE` | `/api/suppliers/{id}/` | Read or manage a supplier |
| `GET/POST` | `/api/sales/` | List sales or record a sale |

Create a sale with `{"product": 1, "quantity": 2, "customer_name": "Walk-in"}`. The API snapshots the unit price and rejects sales that exceed available stock.

## Tests

```bash
cd backend
python manage.py test
```

## Project layout

```text
backend/   Django project, API, models, migrations, tests
frontend/  React dashboard
```

This is a learning and portfolio project. Before production use, configure a production database, HTTPS, secure secrets, backups, and deployment-specific CORS settings.