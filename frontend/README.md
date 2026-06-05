# NewsPulse Frontend

Next.js dashboard for real-time keyword news monitoring. Pairs with the FastAPI backend in the parent `newspulse` repository.

## Stack

- Next.js 15, React 19, TypeScript
- TailwindCSS
- Recharts

## Setup

```powershell
npm install
copy .env.local.example .env.local
npm run dev
```

Open http://localhost:3000

## Environment

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | FastAPI backend base URL | `http://127.0.0.1:8000` |

The app falls back to local browser storage for search history when the backend is offline.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Run production server |
| `npm run lint` | Run Next.js linter |

## Full stack

See the [repository root README](../README.md) for backend setup and API documentation.
