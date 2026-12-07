# akslet

akslet is a TypeScript MERN monorepo. The Vite + React public website is in `client/`, the Express + MongoDB API and its environment are in `server/`, and the standalone admin app is in `adminpanel/`.

## Requirements

- Node.js 20.19 or newer
- npm 10 or newer
- A verified Resend sending domain and API key for email delivery
- MongoDB for saving admin edits and optionally storing contact requests

## Setup

1. Install dependencies with `npm install`.
2. Copy `server/.env.example` to `server/.env`. Client and admin build overrides can be set in `client/.env` and `adminpanel/.env`.
3. Set a private strong `ADMIN_PASSWORD` and replace `ADMIN_SESSION_SECRET` with a unique random value of at least 32 characters in `server/.env`. Keep environment files private and never commit them.
4. Configure `MONGODB_URI`; MongoDB is required to save admin edits. Verify your sending domain in Resend, then set `RESEND_API_KEY` and `RESEND_FROM` to deliver contact requests and website suggestions.
5. Start the website, API, and separate admin panel with `npm run dev`.
6. Open the public site at `http://localhost:5173`, the admin panel at `http://localhost:5174`, or the API health check at `http://localhost:4000/api/health`.

The API starts without a database so its health endpoint remains available. Admin login uses the configured email/password and requires MongoDB to save content. Admin sessions use an eight-hour, HttpOnly, SameSite cookie and login attempts are rate limited. Local development accepts both `localhost` and `127.0.0.1`; production must set the public website in `CLIENT_ORIGIN` and the separately deployed admin site in `ADMIN_PANEL_ORIGIN`.

## Scripts

- `npm run dev`: start the client, API, and admin panel together
- `npm run dev:web`, `npm run dev:api`, `npm run dev:admin`: start one app
- `npm run build`: build all three workspaces
- `npm run typecheck`: check TypeScript in all workspaces
- `npm run lint`: run ESLint in all workspaces
- `npm start`: start the compiled API

The TypeScript ESLint parser currently pulls a vulnerable `minimatch` range, so the root npm override pins the patched `11.0.1` release. Keep this override until the parser's declared range includes the fix.

The admin panel edits brand details and logo, navigation, homepage sections, ten standard service cards plus a full-width custom service card, the project portfolio, the six-step process, industries shown in the “Who we work with” marquee, reasons to choose akslet, contact form options/extra questions, the visitor suggestion section, footer links, and all four policy pages. The desktop navigation groups Process and Why akslet under an accessible More menu. Every service field, including the custom service card's feature list and call-to-action, is editable. Repeatable lists support add, remove, and reorder. Project images, the brand logo, and footer social icons can be uploaded (JPG, PNG, WebP, or GIF, up to 5 MB) to MongoDB GridFS or provided as an image URL. Footer social images are displayed at no more than 15 × 15 px, matching the built-in icons. Changes are saved in MongoDB and served to the public site.

Visitors can send a suggestion from `/suggestions`. Suggestions are emailed to `info@akslet.com` when Resend is configured; an optional name and required email address are included for reply, and suggestions are not stored in MongoDB. Verify the sending domain in Resend, then configure `RESEND_API_KEY` and `RESEND_FROM`. Submissions are rate limited.

Contact submissions are validated on both client and server, rate limited, and emailed to the contact email configured in the admin panel; the submitter's name is used as the sender display name and their email is the reply-to address. A phone number and one JPG, PNG, WebP, GIF, or PDF attachment (up to 10 MB) are optional. Static JPG, PNG, and WebP images are compressed in the browser toward 2 MB before upload; PDFs and animated images remain unchanged. When MongoDB is connected, the phone number is stored with the inquiry. Configure `RESEND_API_KEY`, `RESEND_FROM`, `CONTACT_EMAIL`, `CLIENT_ORIGIN`, and `ADMIN_PANEL_ORIGIN` before production use. Render sets `PORT` automatically; the API listens on `PORT` or `API_PORT`. The API trusts one reverse-proxy hop for visitor IP detection and rate limiting; keep this setting aligned with the hosting provider's proxy topology.

## Frontend Deployment

Deploy the API from the repo root with `render.yaml` (build `npm install && npm run build --workspace server`, start `npm run start`). The backend root redirects visitors to `FRONTEND_URL` (default `https://akslet.com`); the API health check remains available at `/api/health`. The production client sends API requests to `https://akslet.onrender.com` by default. To use another API host, set `VITE_API_URL` in the frontend hosting provider's build environment to the API origin only (for example, `https://api.example.com`), without `/api` or `/api/health`. Local development uses the Vite proxy to the local API at `http://localhost:4000`; `VITE_API_URL` applies only to production builds. Set `CLIENT_ORIGIN` to exact public website origins and `ADMIN_PANEL_ORIGIN` to the exact admin site origin. Production admin cookies use `SameSite=None; Secure`, and admin write requests are restricted to those configured origins. After changing `CLIENT_ORIGIN` in `render.yaml`, redeploy the API service so the live CORS policy updates.

## Admin Panel Deployment

The admin panel is a separate Render static site defined in `render.yaml`, built from `adminpanel/` and published from `adminpanel/dist`. Apply the Blueprint from the Render Dashboard to create `akslet-admin-panel`; it uses `VITE_API_URL=https://akslet.onrender.com` and links back to `https://akslet.com`. After the site is created, copy its exact `onrender.com` origin into `ADMIN_PANEL_ORIGIN` on the API web service in Render, then redeploy the API. Keep `CLIENT_ORIGIN` set to the exact public website origins (`https://akslet.com`, `https://www.akslet.com`, and the Vercel fallback). Admin login uses the API's configured `ADMIN_EMAIL` and `ADMIN_PASSWORD`; open the admin using its own Render URL, not the public site's `/razaadmin` path.

## Search Visibility

The public homepage includes a canonical URL, editable title/description metadata, Open Graph/Twitter tags, Organization/WebSite JSON-LD, `robots.txt`, and `sitemap.xml`. After deploying to `https://akslet.com`, verify the domain in Google Search Console and submit `https://akslet.com/sitemap.xml`. If the production domain changes, update the canonical and sitemap URLs consistently before launch. Rankings depend on useful original content, competition, links, and site performance; metadata alone cannot guarantee a position.