# AKSLET

AKSLET is a TypeScript MERN monorepo. The Vite + React client is in `client/`; the Express + MongoDB API is in `server/`.

## Requirements

- Node.js 20.19 or newer
- npm 10 or newer
- SMTP credentials from your email provider for contact delivery
- MongoDB for saving admin edits and optionally storing contact requests

## Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env`.
3. Set a private strong `ADMIN_PASSWORD` and replace `ADMIN_SESSION_SECRET` with a unique random value of at least 32 characters. Keep `.env` private and never commit it.
4. Configure `MONGODB_URI`; MongoDB is required to save admin edits. Set SMTP values from your mail provider to deliver contact requests and website suggestions.
5. Start both apps with `npm run dev`.
6. Open the public site at `http://localhost:5173` or the admin panel at `http://localhost:5173/razaadmin`. The API health check is at `http://localhost:4000/api/health`.

The API starts without a database so its health endpoint remains available. Admin login uses the configured email/password and requires MongoDB to save content. Admin sessions use an eight-hour, HttpOnly, SameSite cookie and login attempts are rate limited. Local development accepts both `localhost` and `127.0.0.1`; production must set exact frontend origins in `CLIENT_ORIGIN`.

## Scripts

- `npm run dev`: start the client and API together
- `npm run build`: build both workspaces
- `npm run typecheck`: check TypeScript in both workspaces
- `npm run lint`: run ESLint in both workspaces
- `npm start`: start the compiled API

The TypeScript ESLint parser currently pulls a vulnerable `minimatch` range, so the root npm override pins the patched `11.0.1` release. Keep this override until the parser's declared range includes the fix.

The admin panel edits brand details and logo, navigation, homepage sections, ten standard service cards plus a full-width custom service card, the project portfolio, the six-step process, industries shown in the “Who we work with” marquee, reasons to choose AKSLET, contact form options/extra questions, the visitor suggestion section, footer links, and all four policy pages. The desktop navigation groups Process and Why AKSLET under an accessible More menu. Every service field, including the custom service card's feature list and call-to-action, is editable. Repeatable lists support add, remove, and reorder. Project images, the brand logo, and footer social icons can be uploaded (JPG, PNG, WebP, or GIF, up to 5 MB) to MongoDB GridFS or provided as an image URL. Footer social images are displayed at no more than 15 × 15 px, matching the built-in icons. Changes are saved in MongoDB and served to the public site.

Visitors can send a suggestion from `/suggestions`. Suggestions are emailed to `info@akslet.com` when SMTP is configured; an optional name and required email address are included for reply, and suggestions are not stored in MongoDB. Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and optionally `SMTP_FROM` to enable delivery. Submissions are rate limited.

Contact submissions are validated on both client and server, rate limited, and emailed to the contact email configured in the admin panel; when MongoDB is connected, a copy is also stored. Configure `CLIENT_ORIGIN`, `NODE_ENV=production`, and `SMTP_SECURE=true` where appropriate before production use. The API trusts one reverse-proxy hop for visitor IP detection and rate limiting; keep this setting aligned with the hosting provider's proxy topology.

## Frontend Deployment

The backend root (`https://akslet.onrender.com/`) redirects visitors to the public frontend at `https://aksletfrontend.netlify.app`; the API health check remains available at `/api/health`. The production client sends API requests to `https://akslet.onrender.com` by default. To use another API host, set `VITE_API_URL` in the frontend hosting provider's build environment to the API origin only (for example, `https://api.example.com`), without `/api` or `/api/health`. Local development uses the Vite proxy to the local API at `http://localhost:4000`; `VITE_API_URL` applies only to production builds. Set the backend's `CLIENT_ORIGIN` to a comma-separated list of exact frontend origins (for example, `https://akslet.com,https://aksletfrontend.netlify.app`) so each deployed frontend can make credentialed API requests. Production admin cookies use `SameSite=None; Secure` to support the separate frontend and API domains; admin write requests are restricted to the configured frontend origins. For strongest browser compatibility, a same-site custom domain or same-origin API proxy is recommended.

## Search Visibility

The public homepage includes a canonical URL, editable title/description metadata, Open Graph/Twitter tags, Organization/WebSite JSON-LD, `robots.txt`, and `sitemap.xml`. After deploying to `https://akslet.com`, verify the domain in Google Search Console and submit `https://akslet.com/sitemap.xml`. If the production domain changes, update the canonical and sitemap URLs consistently before launch. Rankings depend on useful original content, competition, links, and site performance; metadata alone cannot guarantee a position.