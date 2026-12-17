# Rateflow | API Rate Limiter

Rateflow is a React console and Express API for managing daily API request quotas. Users can create an account, retrieve their API key, test a request, and switch plans. Administrators can review usage across accounts, export CSV reports, and regenerate keys.

The rate limiter applies to **`GET /api/data`**. Opening the console, viewing usage, and changing plans do not consume requests.

| Plan | Requests per UTC day | Warning threshold |
| --- | ---: | ---: |
| Basic (default) | 100 | 90 |
| Pro | 1,000 | 900 |
| Premium | 10,000 | 9,000 |

Plan changes are free and take effect immediately. The API key and today's request count stay the same. For example, a Basic user who has made 80 requests has 920 remaining after switching to Pro. Downgrading below the current count blocks further requests until the next UTC day or an upgrade.

## Run locally

Use Node.js 24 with npm and a MongoDB database. Plan changes use transactions, so choose a replica set or sharded cluster, such as a MongoDB Atlas cluster. Gmail OAuth2 credentials are optional for local development.

### 1. Configure the backend

Create `backend/.env` for a new installation. If the file already exists, keep its current secrets.

```dotenv
PORT=3000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>/rateflow
JWT_SECRET=<random-signing-secret>
JWT_EXPIRES_IN=7d
API_KEY_ENCRYPTION_KEY=<64-hex-characters>
```

Replace the placeholders. Run this command twice and use one output for `JWT_SECRET` and the other for `API_KEY_ENCRYPTION_KEY`.

```sh
node -p "require('node:crypto').randomBytes(32).toString('hex')"
```

Keep `backend/.env` private. Back up the encryption key and share the same value across API instances. Changing it without migrating the encrypted data prevents users from revealing previously stored keys.

### 2. Start the API and console

Open two terminals at the repository root. In the first, start the Express API.

```sh
cd backend
npm install
npm run dev
```

The API starts listening on port 3000 after MongoDB connects. In the second terminal, start the React console.

```sh
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Vite forwards `/api` requests to `http://localhost:3000`. If you change `PORT`, update the proxy in [vite.config.js](frontend/vite.config.js) too.

### 3. Make your first request

1. Select **Create account** and register. The console starts new users on Basic.
2. Open **Profile**, select **Show key**, then **Copy key**.
3. In **Overview**, paste the key into **Test request** and select **Send request**.
4. Look for **Access granted** and a daily usage count of 1 on a fresh account.
5. Open **Plans**, choose a different limit, and confirm. Return to **Overview** to check the updated quota.

You can also call the same endpoint from a terminal. Replace the placeholder with your key.

```sh
curl -H "x-api-key: YOUR_API_KEY" http://localhost:3000/api/data
```

On Windows PowerShell, use `curl.exe` if `curl` resolves to a PowerShell alias.

## API reference

The local base URL is `http://localhost:3000/api`. Send JSON bodies with `Content-Type: application/json`.

- **Bearer** routes accept `Authorization: Bearer <token>` using the JWT returned by registration or login.
- **Admin** routes require a bearer token with the `admin` role.
- **API key** requests use `x-api-key: <key>`. The console's request tester uses this header.

| Method | Path | Access | Behavior |
| --- | --- | --- | --- |
| POST | `/users` | Public | Register with `name`, `email`, `password` and optional `plan`. Returns the user, token and API key. |
| POST | `/auth/register` | Public | Register with the same fields. Returns the user and token. Retrieve the key through Profile. |
| POST | `/auth/login` | Public | Sign in with `email` and `password`. |
| GET | `/data` | API key | Consume one request on success. |
| GET | `/users/me` | Bearer | Read the signed-in user's profile. |
| GET | `/users/me/usage` | Bearer | Read the UTC date, count, limit, current plan, plan options and key status. |
| GET | `/users/me/api-key` | Bearer | Reveal the owner's stored key or check whether a legacy key exists. |
| POST | `/users/me/api-key` | Bearer | Set up a missing key or migrate a legacy key. |
| PUT | `/users/:id` | Bearer | Update your name or email. Admins can update other accounts. |
| POST | `/subscriptions` | Bearer | Change your plan. Only admins may target another `userId`. |
| GET | `/admin/dashboard` | Admin | List usage by `date` (YYYY-MM-DD), `page` and `limit`. Defaults to today in UTC, page 1 and 10 users. |
| GET | `/admin/dashboard/csv` | Admin | Download all users' usage for an optional `date`. |
| PUT | `/admin/users/:id/apikey` | Admin | Issue a replacement key and invalidate the old one. |

### Change a plan

Send the following body to `POST /api/subscriptions` with a bearer token.

```json
{ "plan": "pro" }
```

Accepted values are `basic`, `pro` and `premium`. A change returns `201` and records the new subscription. Selecting the current plan returns `200` without creating a duplicate. The [plan limits](backend/src/plans.js) are shared by the usage endpoint and the rate limiter.

### API key storage

The backend uses SHA-256 hashes to look up keys and AES-256-GCM encrypted copies to reveal them in Profile. Older accounts may have only a hash. In that case, Profile lets the owner save the original key or confirm a replacement. Replacing a key immediately invalidates the previous one.

The setup endpoint accepts `{"action":"save","key":"<existing-key>"}`, `{"action":"replace"}` for a lost legacy key, or `{"action":"create"}` for an account with no key.

### Request limits and errors

For `GET /api/data`, a missing key returns `401`, an invalid key returns `403`, and an exhausted quota returns `429`. The last request within the limit succeeds. For example, Basic allows request 100 and blocks request 101.

## Administration and email

Set `ADMIN_EMAIL` in `backend/.env` before registering the intended administrator. The backend assigns the admin role at signup when the email matches exactly. Changing the setting does not promote an existing account.

> **Deployment caution:** Registration does not verify ownership of the admin email address. Provision the administrator before opening registration to others.

For usage alerts and emailed reports, add the Gmail OAuth2 settings to the same file and restart the backend.

```dotenv
ADMIN_EMAIL=admin@example.com
EMAIL_USER=sender@gmail.com
CLIENT_ID=<google-oauth-client-id>
CLIENT_SECRET=<google-oauth-client-secret>
REFRESH_TOKEN=<google-oauth-refresh-token>
```

The API attempts to send a warning at 90% usage and a limit notification on the first blocked request. These alerts run in the request handler. The admin console also supports CSV downloads without the scheduler.

### Optional scheduled jobs

> **Data retention warning:** The [scheduler](backend/index.js) deletes **all usage records** at midnight in the server's local time zone. The rate limiter already counts requests by UTC date. Running this job removes historical counts and can reset a quota partway through a UTC day.

Run the following commands from `backend/` only when you want those jobs or an emailed report.

| Command | Effect |
| --- | --- |
| `npm run cron` | Start the scheduler alone. It runs the midnight deletion and sends a report at 08:00 server time. |
| `npm run all` | Start both the API and scheduler. Use this instead of running them separately. |
| `node src/scripts/sendCsvReport.js` | Generate and email a report immediately. |

The [report script](backend/src/scripts/sendCsvReport.js) uses the current UTC date at execution time. It writes `backend/reports/usage-YYYY-MM-DD.csv` and emails it to `ADMIN_EMAIL`. The morning report covers the current UTC day so far.

## Tests and production build

| Directory | Command | Purpose |
| --- | --- | --- |
| `backend/` | `node --test` | Test profile key migration, authorization and subscription changes with mocked database operations. |
| `frontend/` | `npx playwright test` | Run mobile and desktop browser flows with mocked API responses. Install Google Chrome and start the Vite server first. |
| `frontend/` | `npm run build` | Build the React console into `frontend/dist/`. |

For deployment, serve the built files and forward same-origin `/api` requests to Express. The Vite development proxy only runs during development.

## Project layout

| Location | Responsibility |
| --- | --- |
| [backend/app.js](backend/app.js) | Express API startup and route registration |
| [backend/src/routes](backend/src/routes) | Authentication, account management, subscriptions and reporting |
| [backend/src/middleware](backend/src/middleware) | JWT checks, role checks and daily request limits |
| [backend/src/models](backend/src/models) | Mongoose schemas for users, usage and subscriptions |
| [backend/src/utils](backend/src/utils) | MongoDB connection, API key storage, JWT signing and email |
| [frontend/src](frontend/src) | React console organized by authentication, dashboard, profile, plans and admin features |
| [frontend/src/api](frontend/src/api) | HTTP client and endpoint functions |
