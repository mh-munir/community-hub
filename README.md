# Community Hub

Community Hub is organized as a Next.js frontend in `frontend/`, a FastAPI
backend in `backend/`, and a PostgreSQL database.

## Run with Docker Compose

Install Docker Desktop, then from the project root run:

```bash
docker compose up --build
```

For Docker Compose, copy `.env.example` to `.env`. To use Supabase, replace
`DATABASE_URL` with the Supabase PostgreSQL connection URI using the
`postgresql+psycopg://` driver and `sslmode=require`.

- Frontend: <http://localhost:3000>
- FastAPI docs: <http://localhost:8000/docs>
- API and database health: <http://localhost:8000/api/health>
- Public aggregate community stats: <http://localhost:8000/api/public/stats>
- PostgreSQL: `localhost:5432` (`community_hub` / `community_hub`)

The database health endpoint executes a query against PostgreSQL and returns
HTTP 503 if the database is unavailable. The public stats endpoint returns
aggregate registered-user and CHP-member counts without exposing user records.
Existing accounts default to the regular user type, so the CHP count remains
zero until a separate CHP registration flow is added. Active users are accounts
with an approved activation in the last 30 days. PostgreSQL data is kept in the
`postgres_data` Docker volume.

## Run services locally

Start PostgreSQL first (Docker Compose can provide only the database with
`docker compose up db -d`). Then open separate terminals:

```bash
# Terminal 1: FastAPI
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
Copy-Item .env.example .env  # PowerShell; on macOS/Linux: cp .env.example .env
uvicorn app.main:app --reload
```

```bash
# Terminal 2: Next.js frontend (from the project root)
cd frontend
npm install
Copy-Item .env.example .env  # PowerShell; on macOS/Linux: cp .env.example .env
npm run dev
```

Open <http://localhost:3000> to view the Community Hub homepage.

The frontend's reusable UI components are maintained in
`frontend/components/ui` using shadcn/ui patterns, Radix primitives, and
Tailwind CSS. Brand tokens and global styles are in `frontend/app/globals.css`.

## User accounts

The registration form creates a PostgreSQL user record and signs the user in.
Log in verifies the saved phone number and password; authenticated users can
view their private dashboard at `/dashboard`. Wallet balances are stored as
decimal values on each user record and default to ৳0.00. Existing databases
receive the wallet column when the API starts. The API returns only the
authenticated user's balance; deposits and withdrawals are not implemented.
The dashboard overview summarizes account details, wallet balance, selected
products, referral generations and earnings, and recent order statuses.
Passwords are stored as PBKDF2 hashes, and the browser session token is stored
as a hash in `user_sessions` and sent only in an HTTP-only cookie. The API does
not expose a public list of users.

The API creates the user and session tables when it starts. Password reset is
not enabled because no phone or email delivery provider is configured.

## Referrals, orders, and wallet rewards

Each member receives a unique referral code based on their member ID (for
example, `CH01`). Share the link from `/dashboard/referrals`; new registrations
can also enter the code manually. An existing account cannot change its sponsor.

An approved activation or shop order can credit fixed rewards to up to ten
uplines: ৳12, ৳10, ৳8, ৳6, ৳4, ৳2, then ৳1 for each of generations 7–10. This
is a fixed schedule, not a percentage; the maximum total for one qualifying
order is ৳46. Joining alone does not generate rewards.

The dashboard's Share and Earn card is disabled until at least three direct
referrals have an approved activation within the last 30 days. Their latest
approved activation date and member ID appear in the 30-day activation tracker.
Pending or rejected activation orders, shop-only orders, and activations in
lower generations do not count. Each referral's 30-day activation bar starts
from that member's latest approved activation date.

Members submit paid-order transaction IDs at `/dashboard/orders`. Product
prices are validated by the backend. Payments currently use personal bKash or
Nagad numbers and are **not automatically verified**. Do not approve an order
until its payment is checked against the receiving account. Admins sign in at
`/admin/login` with an email and password; authenticated admins can review
orders at `/admin/orders`. The first Super Admin is created from the backend
environment configuration. Super Admins can create and deactivate staff admin
accounts at `/admin/team`; staff admins can review orders but cannot manage
admin access. Admin sessions are stored as hashed, revocable database sessions
in a separate HttpOnly cookie. Approving an order credits its eligible uplines'
wallets once. Wallet withdrawals and payment-gateway integration are not
implemented.

Admins can update the public homepage at `/admin/content`, including its copy,
navigation labels, logo, hero image, activation price, and section cards. Manage
the activation and shop catalogs separately at `/admin/activation-products` and
`/admin/shop-products`. Product records and homepage content are stored in
PostgreSQL. Image uploads accept JPEG, PNG, and WebP files up to 5 MB; uploaded
files are persisted in the `api_media` Docker volume. Product catalogs start
empty rather than displaying demo products. Add at least two active activation
products before registration can be completed.

## Configuration

- `backend/.env`: `DATABASE_URL`, comma-separated `FRONTEND_ORIGINS`,
  `SESSION_TTL_SECONDS`, `COOKIE_SECURE`, `BKASH_PAYMENT_NUMBER`,
  `NAGAD_PAYMENT_NUMBER`, and the first-admin bootstrap values
  `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PASSWORD`, and optionally
  `SUPER_ADMIN_NAME`.
- `frontend/.env`: browser-visible `NEXT_PUBLIC_API_URL`.
- The project-root `.env` configures Docker Compose, including the database
  connection string, payment receiving numbers, the `SUPER_ADMIN_*` bootstrap
  values, and the frontend API URL.
- Before the first backend startup, set a unique admin email and a strong
  password of at least 12 characters in the backend environment. Keep these
  credentials private and do not commit them. Startup creates the Super Admin
  only if that email is not already registered as an admin. It never resets an
  existing password or promotes an existing staff account.
- Compose uses development credentials for local use only. Set secure
  credentials before deploying to a shared or production environment. Use
  HTTPS and set `COOKIE_SECURE=true` in production.
