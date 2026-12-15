# Hotel Website

A React and Express hotel website with an admin area. MySQL is the source of truth for editable site content, bookings, guest messages, administrator accounts, and sent-email history.

## Project structure

```text
src/
  admin/                 Admin pages and content editors
  components/            Shared UI components
  context/               Shared client state and actions
  data/                  Empty defaults for customer-managed data
  pages/                 Public website pages
  services/              Frontend API client
  utils/                 Reusable frontend utilities
server/
  database/
    migrations/          Ordered, version-controlled MySQL schema changes
    migrate.js           Applies pending SQL migrations
    seed.js              Inserts initial website content without overwriting edits
  src/
    config/              Database connection and application configuration
    middleware/          Express middleware, including admin authentication
    repositories/        SQL queries and persistence
    routes/              HTTP route definitions
    services/             Business logic
    app.js                Express application setup
    server.js             Database check and HTTP server startup
```

### Data and persistence

- `site_content` stores flexible editor-managed website content as MySQL JSON values. Public requests only receive rows marked public; administrator-only settings require a valid admin token.
- `bookings` and `messages` are separate tables with indexed status and creation time. Their flexible form fields are stored as JSON records.
- `sent_emails` stores the email delivery history.
- `admin_users` stores a salted password hash. The initial account is created from server environment variables only when the table is empty.
- Guest identity-image data is deliberately not saved in MySQL. Use a separately secured document-storage workflow if the business requires retaining identity documents.
- Old browser `localStorage` content and the previous PostgreSQL/SQLite data are not imported. New installations start without customer-specific sample content.
- The seed command initializes empty room, dining, event, gallery, slider, and video collections. Add each customer's content through the admin area; existing database content is not overwritten by seeding.
- These blank defaults apply to new installations only. Existing `hotel_website` content is preserved and must be cleared separately if you later decide to remove it.

## Requirements

- Node.js 20 or newer
- npm
- MySQL 8.0 or newer

## First-time setup

### 1. Create a MySQL database and application user

Run these statements in MySQL Workbench or a MySQL administrative session, choosing a unique password:

```sql
CREATE DATABASE hotel_website
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE USER 'hotel_app'@'localhost' IDENTIFIED BY 'replace_with_a_unique_password';
GRANT ALL PRIVILEGES ON hotel_website.* TO 'hotel_app'@'localhost';
```

For a remote MySQL host, create the application user with the host and privileges required by your hosting provider rather than granting broad access.

### 2. Install dependencies and configure environment files

From the project root, in PowerShell:

```powershell
npm install
npm install --prefix server
Copy-Item .env.example .env
Copy-Item server\.env.example server\.env
```

Update `server\.env` with the MySQL host, database name, user, and password. Replace the example admin credentials and JWT secret with strong unique values. Do not commit either `.env` file.

`VITE_API_URL=/api` in the root `.env` works with the Vite development proxy. For a separately hosted frontend, set it to the deployed API URL ending in `/api`.

For local XAMPP only, if its `root` account has no password, set `DB_USER=root` and leave `DB_PASSWORD=` explicitly empty in `server\.env`. This is allowed only for a local host outside production mode; use a dedicated database account with a strong password elsewhere.

### 3. Create and seed the schema

Ensure MySQL is running, then run:

```powershell
npm run db:migrate
npm run db:seed
```

Migrations are applied once and recorded in `schema_migrations`. Add future schema changes as new, ordered `.sql` files under `server/database/migrations/`; do not edit an already-applied migration. The seed command is safe to rerun and does not replace content that has already been edited.

### 4. Start the website and API

Open two terminals in the project root:

```powershell
npm run dev
```

```powershell
npm run dev:server
```

The website is served by Vite (normally `http://localhost:5173`) and the API by Express on port `5000`. Vite proxies `/api` and `/uploads` to Express.

The initial admin username and password come from `ADMIN_USER` and `ADMIN_PASS` in `server\.env`, and are used only when the database has no admin account. After logging in, change the password from the admin security page; passwords must be at least 12 characters. Keep `ADMIN_JWT_SECRET` configured at all times. The bootstrap username and password can be removed after the first account is created.

## Useful commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the frontend development server |
| `npm run dev:server` | Start the backend with file watching |
| `npm run db:migrate` | Apply pending MySQL migrations |
| `npm run db:seed` | Initialize empty content collections for a new database |
| `npm run build` | Create the frontend production build |
| `npm run lint` | Lint frontend source |
| `npm run lint:server` | Lint backend source and database scripts |
| `npm run lint:all` | Run both frontend and backend linters |

For production, build the frontend with `npm run build`, configure the backend environment, apply migrations, seed only a new database, and serve the frontend/API behind HTTPS. Keep uploaded files and database backups in persistent storage.

## Development conventions

- Keep route handlers focused on HTTP concerns; put SQL in repositories and business rules in services.
- Use parameterized SQL for values. Add schema changes as forward-only migrations.
- Keep secrets in environment variables and never return private content from public endpoints.
- Add comments only where they clarify intent, a constraint, or non-obvious behavior; avoid narrating straightforward code.
- Run `npm run lint:all` and `npm run build` before submitting changes.

There is not yet a project-owned automated API/integration test suite. Database-dependent changes should be verified against a disposable MySQL database before deployment.
