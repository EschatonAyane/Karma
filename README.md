# NewsPulse

Real-time news monitoring platform that tracks keywords and displays related news from GDELT.

## Project structure

```
newspulse/
├── backend/          # FastAPI + SQLite API
├── frontend/         # Next.js dashboard
├── .gitignore
└── README.md
```

## Stack

- **Frontend:** Next.js 15, TypeScript, TailwindCSS
- **Backend:** FastAPI, Python 3.12
- **Database:** SQLite

## Quick start

### Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

API docs: http://127.0.0.1:8000/docs

### Frontend

```powershell
cd frontend
npm install
copy .env.local.example .env.local
npm run dev
```

App: http://localhost:3000

## API

| Endpoint | Description |
|----------|-------------|
| `GET /search?keyword=` | Search GDELT and store results |
| `GET /history` | Recent search history |
| `GET /trends` | Article counts per keyword |
| `GET /history/{id}/articles` | Articles for a past search |

## Publishing to GitHub

From the repository root (`newspulse/`, not `frontend/`):

```powershell
cd C:\Users\31470\Projects\newspulse
git init
git add .
git status
git commit -m "Initial commit: NewsPulse news monitoring platform"
```

Create a new empty repository on GitHub, then:

```powershell
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/newspulse.git
git push -u origin main
```

Before pushing, confirm `git status` does not list:

- `frontend/node_modules/`
- `frontend/.next/`
- `frontend/.env.local`
- `backend/.venv/`
- `backend/*.db`

Copy `frontend/.env.local.example` to `.env.local` locally after cloning; never commit real environment files.
