# Bank Loan Management System deployment

The frontend is a static JavaScript app. It builds without a bundler or additional npm dependencies; the build copies the production frontend into `dist/` and injects the public API base URL into `config.js`.

## Deploy the frontend to Vercel

1. Import this repository into Vercel and use the repository root as the project root.
2. Add the environment variable `VITE_API_URL` for Preview and Production. Its value must be the HTTPS backend base URL ending in `/api`, for example `https://your-backend.example.com/api`.
3. Deploy. `vercel.json` runs `npm run build`, publishes `dist/`, and sends browser routes back to `index.html`.
4. In the backend hosting provider, set `CLIENT_URL` to the exact Vercel origin (for example `https://your-app.vercel.app`). For a custom domain, include that origin too. The existing backend CORS configuration reads this setting; backend source does not need changes.

Vercel provides HTTPS for its deployed domains. Service workers and PWA installation require HTTPS in production; localhost is allowed for development.

## Local development

The checked-in `frontend/config.js` points to `http://localhost:5000/api`, matching the current local backend. Start the backend from the repository's `backend/` folder with `npm run dev`, then open `http://localhost:5000`. Keep that address local; it is not reachable by users of a deployed site.

## Local production build

In PowerShell, set the API URL and build:

```powershell
$env:VITE_API_URL = 'https://your-backend.example.com/api'
npm run build
```

The generated `dist/config.js` contains only the public API URL, never backend secrets. Do not put MongoDB credentials, JWT signing secrets, or other private keys in `VITE_*` variables.

## PWA behavior

- The service worker caches the application shell and offline page only. It bypasses `/api/`, `/uploads/`, cross-origin requests, and non-GET requests, so private API responses and documents are not stored in its cache.
- Offline mode displays `offline.html`; account and loan data still require a connection to the backend.
- A waiting service worker shows an **Update available** action. Choosing it activates the new shell and reloads the page.
- Chrome and Edge offer the native install prompt on supported devices. Other browsers use their own install or Add to Home Screen menu.
