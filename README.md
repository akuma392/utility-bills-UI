# UtilitySync Frontend

UtilitySync is a responsive React dashboard for tracking home utility accounts. The current implemented integration is SBPDCL electricity accounts; LPG, water, and broadband screens are present as coming-soon placeholders.

The app uses a MongoDB-backed utility backend, supports email/password and Google authentication, and uses a cache-first refresh flow for electricity meter data.

## Live Application

- Frontend: [https://utility-bills-ui.netlify.app/](https://utility-bills-ui.netlify.app/)
- Backend: [https://utility-bills-backend.onrender.com](https://utility-bills-backend.onrender.com)

## Features

- Email/password signup and login
- Google OAuth sign-in
- Light and dark themes persisted in local storage
- SBPDCL electricity account management
- Cache-first and forced utility account synchronization
- Per-account manual refresh
- Recharge and cache history drawer
- Six-month spending analytics
- Profile name and avatar management
- Monthly bills ledger
- Responsive desktop and mobile sidebar
- Backend and MongoDB health status
- Account search by CA number, consumer name, or label
- LPG, water, and broadband placeholders

## Tech Stack

- React 18
- Create React App / React Scripts 5
- Tailwind CSS 3
- Recharts
- Lucide React
- `@react-oauth/google`
- Browser `fetch` API
- MongoDB-backed external REST API

## Requirements

- Node.js 16 or newer
- npm
- A running UtilitySync backend, or access to the default hosted backend
- A Google OAuth Web Client ID for Google sign-in

## Installation

```bash
npm install
```

## Environment Variables

Create or update `.env` in the project root:

```dotenv
REACT_APP_API_BASE_URL=https://utility-bills-backend.onrender.com
REACT_APP_GOOGLE_CLIENT_ID=<your-google-oauth-web-client-id>
```

| Variable | Required | Description |
| --- | --- | --- |
| `REACT_APP_API_BASE_URL` | No | Backend base URL. Defaults to `https://utility-bills-backend.onrender.com`. Trailing slashes are removed by the frontend client. |
| `REACT_APP_GOOGLE_CLIENT_ID` | For Google login | Google OAuth Web Client ID. When absent, the Google login button is hidden. |

Create React App loads these variables at build time. Restart the development server after changing `.env`.

> Never place private API secrets, Google client secrets, database credentials, or JWT secrets in `REACT_APP_*` variables. Create React App exposes these variables to browser JavaScript.

## Running Locally

```bash
npm start
```

The development server normally runs at:

- `http://localhost:3000`

## Available Scripts

| Command | Description |
| --- | --- |
| `npm start` | Starts the React development server. |
| `npm run build` | Creates a production build in `build/`. |
| `npm test` | Starts the Create React App test runner in interactive/watch mode. |
| `npm run eject` | Permanently ejects Create React App configuration. This is a one-way operation. |

## Frontend Navigation Routes

The app uses URL hash navigation instead of React Router.

| Hash route | View | Authentication |
| --- | --- | --- |
| `/` or `#dashboard` | Dashboard summary and electricity accounts | Public landing when signed out; dashboard when signed in |
| `#electricity` | Electricity account view | Optional public view; account actions require login |
| `#lpg` | LPG utility placeholder | Public placeholder |
| `#water` | Water utility placeholder | Public placeholder |
| `#broadband` | Broadband utility placeholder | Public placeholder |
| `#profile` | Profile settings and monthly bills ledger | Login required |
| `#history` | Recharge and cache history | Account data requires login |
| `#analytics` | Six-month spending chart | Login required for account spending data |
| `#settings` | API base and backend health status | Public |

Unknown hash values fall back to the dashboard view.

Examples:

```text
http://localhost:3000/
http://localhost:3000/#profile
http://localhost:3000/#analytics
http://localhost:3000/#settings
```

Profile navigation prompts the login modal when the user is signed out.

## Authentication

Authentication uses the backend REST API and stores the returned JWT in browser local storage under:

```text
utilitysync_token
```

The token is sent to protected endpoints as:

```text
Authorization: Bearer <token>
```

On application startup, the frontend calls `/api/auth/me` if a token exists. Invalid or expired tokens are removed and the user is logged out.

Supported authentication methods:

- Local email/password signup
- Local email/password login
- Google OAuth ID token login

The theme preference is stored separately under:

```text
utilitysync_theme
```

## Utility Accounts

Only electricity/SBPDCL account creation is implemented.

The add-account form accepts:

- Utility type: `electricity`
- Provider: `sbpdcl`
- CA/customer number: 6–20 digits
- Optional label

The dashboard displays:

- Consumer name
- CA number
- Connection status
- Available prepaid balance
- Outstanding amount
- Bill month
- Due date
- Division and sub-division
- Last recharge amount, date, mode, transaction ID, and receipt number
- Cache status and metadata

LPG, water, and broadband are currently UI placeholders and cannot be saved through the account modal.

## Cache and Refresh Behavior

The utility dashboard uses these behaviors:

1. On authentication, it requests utility accounts with normal cache-first behavior.
2. Backend account responses may report `fresh`, `queued`, `refreshing`, or `stale_refreshing` status.
3. If an account needs a background refresh, the dashboard polls every four seconds.
4. Polling stops after no account reports a pending refresh status.
5. "Refresh Now" queues a refresh for one account.
6. "Sync All" forces a fresh dashboard fetch and also checks backend health.

## Backend API Reference

The frontend sends JSON requests to `REACT_APP_API_BASE_URL`. When it is unset, the frontend uses `https://utility-bills-backend.onrender.com`.

### Authentication

| Method | Path | Body | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/signup` | `{ name, email, password }` | Create a local account. |
| `POST` | `/api/auth/login` | `{ email, password }` | Log in with email and password. |
| `POST` | `/api/auth/google` | `{ idToken }` | Exchange a Google OAuth credential for an application token. |
| `GET` | `/api/auth/me` | — | Get the authenticated user. |
| `PATCH` | `/api/auth/profile` | `{ name, avatarUrl }` | Update profile fields. |

### Profile

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/profile` | Get profile details and the monthly bills ledger. |

### Utilities

| Method | Path | Body/Query | Description |
| --- | --- | --- | --- |
| `GET` | `/api/utilities/accounts` | `?force=false&refresh=true` | Get utility accounts and queue state. |
| `POST` | `/api/utilities/accounts` | `{ utilityType, provider, accountNumber, label? }` | Add an SBPDCL electricity account. |
| `POST` | `/api/utilities/accounts/:accountId/refresh` | — | Queue a manual refresh for an account. |
| `GET` | `/api/utilities/spending?months=6` | `months` query parameter | Get monthly spending data. |
| `GET` | `/health` | — | Get backend, MongoDB, and queue health. |

Protected requests require the JWT bearer token. The frontend adds `Content-Type: application/json` to requests and includes the bearer token when present.

If a backend returns a non-success response, the frontend tries to display `error`, `message`, or an HTTP status fallback.

## Production Build

Build the application:

```bash
npm run build
```

The static production bundle is created in `build/`.

When deploying, serve `build/index.html` for the app and configure Google OAuth authorized JavaScript origins and redirect domains for each deployment URL.

Because navigation uses URL hashes, no React route rewrites are required for each hash route.

## Project Structure

```text
src/
├── App.jsx                  # Providers, hash routing, dashboard shell
├── index.js                 # React entry point
├── index.css                # Tailwind and global styles
├── api/
│   └── client.js            # API base URL, auth token, REST functions
├── components/
│   ├── AuthModal.jsx        # Login/signup and Google login
│   ├── AddAccountModal.jsx  # Utility account creation
│   ├── Sidebar.jsx          # Desktop/mobile navigation
│   ├── TopBar.jsx           # Search, health, theme, auth controls
│   ├── ProfileView.jsx      # Profile and monthly bills
│   ├── HistoryDrawer.jsx    # Recharge/cache details
│   ├── ElectricityAccountCard.jsx
│   ├── MonthlySpendingChart.jsx
│   ├── OtherUtilitiesSection.jsx
│   ├── ParticleCanvas.jsx
│   └── SummaryStrip.jsx
├── context/
│   ├── AuthContext.jsx      # User session and authentication
│   └── ThemeContext.jsx     # Light/dark theme state
└── hooks/
    ├── useBackendHealth.js
    └── useUtilityDashboard.js
```

## Browser Storage

| Key | Purpose |
| --- | --- |
| `utilitysync_token` | JWT bearer token |
| `utilitysync_theme` | `light` or `dark` theme preference |

## Troubleshooting

### Google login is not shown

Set `REACT_APP_GOOGLE_CLIENT_ID` and restart `npm start`.

### Google sign-in fails

Verify that:

- The Google OAuth client is a Web application.
- The current localhost or deployed origin is allowed in Google OAuth settings.
- The frontend client ID belongs to the intended backend OAuth configuration.

### Backend requests fail

Check `REACT_APP_API_BASE_URL`, confirm the backend is online, and open **Settings** in the app to inspect backend and MongoDB health.

### Changes to `.env` are not applied

Restart the React development server or rebuild the production bundle after changing environment variables.

## Security Notes

- Do not store passwords or bearer tokens in application source code.
- Do not commit real OAuth secrets or database credentials.
- Restrict Google OAuth origins and backend CORS configuration to approved domains.
- Treat profile avatar data and uploaded image data URLs as application data; the frontend currently compresses uploaded images to a roughly 256-pixel JPEG before saving.
