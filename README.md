# VentureFlow

[Open the live demo](https://ventureflow-jayprajapati.netlify.app/)

Browse founder funding requests, filter by funding type and publish an ask with a live card preview.

## Run locally

Use Node.js 24 and npm. From the project directory run

    npm ci
    npm run build
    npm start

Open http://127.0.0.1:4173 and sign in using **demo@ventureflow.test** and **Explore24!**. Both fields are prefilled. Rebuild after changing the frontend. Restart Node after server changes.

## Design and scope

- React loads the newest deals once and filters locally. A successful post prepends the returned card without a reload. For a larger feed, move filtering and cursor pagination to the server.
- The form and feed share a card component. Picker.jsx handles keyboard selection and custom values. The implied post-money figure divides the ask by the offered ownership fraction and rounds to the nearest rupee.
- Netlify Functions handles hosted requests. Express handles local requests in server.mjs. Both use routes.mjs. validation.mjs enforces the deal rules. store.mjs stores each validated deal as JSON with an integer ID in SQLite. An empty database starts with six fictional deals.
- Login is a single demo check with a local browser flag. The API allows public reads and writes. Use fictional data only. The form blocks repeat clicks during a request. After a timeout, check the feed before retrying because the server may have saved the post.

## JSON API

Send POST requests with Content-Type application/json. Errors return an error string in a JSON object.

| Request | Success | Errors |
| --- | --- | --- |
| POST /api/login with email and password | 200 with ok true | 401 for incorrect credentials |
| GET /api/deals with optional ?type=Equity, Loan or Grant | 200 with a newest-first array | 400 for unknown type |
| POST /api/deals | 201 with the saved deal and id (string or integer) | 422 for invalid fields, 400 for malformed JSON, 413 above 8 KB |

Example request body for a new ask

    {"company":"Luma","founder":"Neha","sector":"Energy","pitch":"Battery rental for shops","amount":500000,"type":"Equity","equity":5}

Company and founder allow 60 characters each, sector 35 and pitch 140. All four are required and single-line. Amount is a whole number from 1,000 to 1,000,000,000 rupees. Equity requires 0.01 to 100 percent with up to two decimals. Omit equity for Loan and Grant.

## Verification

Run npm test for validation, valuation, avatar and API checks. The API tests use a temporary SQLite database and ephemeral ports, including a restart to check persistence. Run npm run check for formatting.

To check the UI, switch themes and try each filter. Enter 2500000 and 5% for an equity ask. The implied valuation should be ₹5,00,00,000. Switch to Grant and confirm the percentage disappears. Publish a fictional ask, verify it appears first and refresh to confirm persistence.


## Deployment

Connect the repository root to Netlify using netlify.toml. The frontend calls /api/login and /api/deals on the same origin. netlify/functions/api.mjs uses the shared routes and validation. No external API keys are required.

On Netlify, hostedStore.mjs writes each new ask to a separate Netlify Blobs key with a timestamp and UUID. Strongly consistent reads return posted asks followed by the six built-in examples. The demo reads the complete collection, so use pagination and indexed storage before scaling. Local SQLite data is separate and excluded from Git.
