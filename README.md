# Bangalore Pincode Explorer

A small full-stack app for looking up Bengaluru (Bangalore) postal codes and the
locality each one serves — search by PIN, area name, or a nearby landmark, and
filter by postal zone (Central / East / West / North / South).

**Stack:** Node.js + Express (REST API + static file server) · vanilla HTML/CSS/JS frontend · JSON dataset (no external DB required).

```
🔎  Try "560034"        -> Koramangala
🔎  Try "Whitefield"    -> 560066
🔎  Try "Metro"         -> localities matching "metro" in their landmark text
```

## Features

- REST API over an 85-entry curated dataset of well-known Bengaluru localities
- Live search-as-you-type across pincode, area name, and landmark
- Zone filter tabs (Central, East, West, North, South)
- Single Express server serves both the API and the static frontend — one process, one port
- No database setup, no build step — `npm install && npm start` and you're running

## Project structure

```
bangalore-pincode-explorer/
├── server/
│   ├── server.js          # Express app: API routes + static file serving
│   ├── package.json
│   ├── data/
│   │   └── pincodes.json  # the dataset (pincode, area, zone, landmark)
│   └── public/             # frontend (served statically by Express)
│       ├── index.html
│       ├── style.css
│       └── app.js
├── .gitignore
└── README.md
```

## Getting started

Requires Node.js 18+.

```bash
git clone https://github.com/<your-username>/bangalore-pincode-explorer.git
cd bangalore-pincode-explorer/server
npm install
npm start
```

Then open **http://localhost:4000**.

For auto-restart on changes during development:

```bash
npm run dev
```

## API reference

All endpoints are served from the same origin as the frontend.

| Method | Endpoint                | Description                                              |
|--------|--------------------------|------------------------------------------------------------|
| GET    | `/api/health`            | Server + dataset status                                    |
| GET    | `/api/zones`             | Distinct list of postal zones                               |
| GET    | `/api/pincodes`          | List entries. Query params: `q` (search text), `zone`       |
| GET    | `/api/pincodes/:code`    | Exact lookup by 6-digit pincode                              |

Examples:

```bash
curl http://localhost:4000/api/pincodes/560034
curl "http://localhost:4000/api/pincodes?q=koramangala"
curl "http://localhost:4000/api/pincodes?zone=East"
```

## About the data

The dataset in `server/data/pincodes.json` is a **curated, best-effort sample**
of ~85 well-known Bengaluru localities compiled from public postal references —
it is not an official India Post feed, and India Post pincodes commonly cover
several localities each, so a couple of mappings are approximate. Corrections
and additions are welcome via pull request; each entry is a plain object:

```json
{ "pincode": "560034", "area": "Koramangala", "zone": "East", "landmark": "Forum Mall" }
```

## Deploying

Because the API and frontend are one Express process, this deploys as a single
web service on most Node hosts (Render, Railway, Fly.io, a VPS, etc.):

1. Set the start command to `npm install && npm start` with root directory `server/`
2. The app reads `PORT` from the environment automatically, falling back to `4000`

## License

MIT — do whatever you'd like with it.
