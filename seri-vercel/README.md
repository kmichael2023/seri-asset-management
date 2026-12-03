# SERI Asset Management System — Vercel Build

## Deploy (2 minutes)

### Option A — Vercel Dashboard (no terminal)
1. Go to vercel.com → Add New → Project → Import this folder (drag the whole folder, or push it to GitHub first and import the repo)
2. Framework Preset: **Vite** (auto-detected)
3. Build Command: `npm run build` · Output Directory: `dist`
4. Click **Deploy**

### Option B — Vercel CLI
```bash
npm install
npm run build
npx vercel --prod
```

## Login (demo accounts)
- Admin: admin@seri.com / admin123
- Technical Staff: tech@seri.com / tech123

Admin can create more users in User Management. New users log in with the credentials the Admin sets.

## Notes
- This Vercel build stores data in the browser (localStorage) — no backend/database needed. Each browser/device has its own data.
- For real multi-device shared data, add a backend later (Supabase / Firebase / Vercel Postgres) — the app's `api()` function in `src/App.tsx` is the single place to swap.
- Do NOT use the demo passwords in production — change them after first login (My Profile → Change password).
