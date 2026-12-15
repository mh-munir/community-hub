# Project Data Rules

- Application data such as users, products, orders, referrals, balances, and account details must come from PostgreSQL through the FastAPI backend.
- Do not hardcode, mock, or silently fall back to sample application data in production UI flows.
- Keep static interface copy and presentation-only constants in the frontend; persist and retrieve business data through the API.
- When data is unavailable, show an explicit loading, empty, or error state rather than invented data.
