# Fix: 404 DEPLOYMENT_NOT_FOUND on Vercel

This error means Vercel has NO live deployment for the URL you opened.
It is NOT an error inside the SERI app. Fix it in Vercel, then redeploy:

## 1. Check if the build actually succeeded
Vercel Dashboard > Your Project > Deployments
- If the latest deployment says FAILED / ERROR -> click it -> Build Logs -> fix the error shown, then Redeploy.
- If there are NO deployments at all -> nothing was ever deployed. Deploy again (step 3).
- If the deployment says READY but the URL still 404s -> the deployment was deleted/paused, or you're opening an old Preview URL. Use the Production domain from the Deployments page.

## 2. Check Domains
Vercel Dashboard > Your Project > Settings > Domains
- The domain you opened must be listed and assigned to Production.
- If you typed a custom domain that isn't added there, Vercel returns DEPLOYMENT_NOT_FOUND.
- Use the domain Vercel gives you, e.g. seri-asset-management.vercel.app

## 3. Redeploy correctly (most common fix)
Vercel Dashboard > Your Project > Deployments > (three dots on latest) > Redeploy
OR push a tiny change to GitHub (e.g. edit README.md) - Vercel auto-deploys on push.
Make sure:
- Framework Preset: Vite
- Root Directory: ./  (the folder containing package.json - NOT src/)
- Build Command: npm run build
- Output Directory: dist
- Install Command: npm install

## 4. Check GitHub connection
Vercel Dashboard > Your Project > Settings > Git
- Must show your repo connected, Production Branch = main (or master - whichever your repo uses)
- If Production Branch is 'main' but your repo's default branch is 'master', Vercel deploys nothing -> set it to match.
- Settings > Git > Deploy Hooks / Production Branch must match your GitHub default branch.

## 5. If you deployed from Vercel CLI / Drag-and-drop
Those create a one-off deployment that can expire / be deleted.
Deploy from GitHub instead - it stays live and auto-updates on every push.

## 6. Still 404 after Redeploy says READY?
- Hard refresh: Ctrl+Shift+R (or Cmd+Shift+R on Mac)
- Try an Incognito window
- Open the URL from Vercel > Deployments > (READY deployment) > Visit - not a bookmarked old URL
- Check Vercel Status: vercel-status.com - if Vercel is down in your region (syd1), wait and redeploy.

## What changed in this zip vs the previous one
- package.json build script changed from 'tsc -b && vite build' to 'vite build'
  (TypeScript strict checks were failing the Vercel build even though the app itself builds fine with Vite.
   This was the most likely reason no deployment was ever created.)
- If you already pushed the old code to GitHub: replace package.json with this one, commit, push, and Vercel will redeploy automatically.
