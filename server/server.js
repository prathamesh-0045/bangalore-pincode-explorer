// Bangalore Pincode Explorer — API server
// Serves a small REST API over a curated Bangalore pincode <-> area dataset,
// and hosts the static frontend from /public.

const path = require("path");
const fs = require("fs");
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 4000;

const DATA_PATH = path.join(__dirname, "data", "pincodes.json");

/** Load + cache the dataset in memory on boot. */
function loadPincodes() {
  const raw = fs.readFileSync(DATA_PATH, "utf-8");
  const data = JSON.parse(raw);
  return data.sort((a, b) => a.pincode.localeCompare(b.pincode));
}

let PINCODES = loadPincodes();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ---- API routes -----------------------------------------------------------

// GET /api/health
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", count: PINCODES.length });
});

// GET /api/zones -> distinct list of zones, for filter UI
app.get("/api/zones", (req, res) => {
  const zones = [...new Set(PINCODES.map((p) => p.zone))].sort();
  res.json(zones);
});

// GET /api/pincodes?zone=East&q=koramangala&page=1&limit=20
app.get("/api/pincodes", (req, res) => {
  const { zone, q } = req.query;
  let results = PINCODES;

  if (zone) {
    results = results.filter(
      (p) => p.zone.toLowerCase() === String(zone).toLowerCase()
    );
  }

  if (q) {
    const needle = String(q).trim().toLowerCase();
    results = results.filter(
      (p) =>
        p.pincode.includes(needle) ||
        p.area.toLowerCase().includes(needle) ||
        (p.landmark && p.landmark.toLowerCase().includes(needle))
    );
  }

  res.json({ count: results.length, results });
});

// GET /api/pincodes/:code -> exact pincode lookup
app.get("/api/pincodes/:code", (req, res) => {
  const match = PINCODES.find((p) => p.pincode === req.params.code);
  if (!match) {
    return res.status(404).json({ error: `No area found for pincode ${req.params.code}` });
  }
  res.json(match);
});

// Fallback: send index.html for any non-API GET (supports direct refresh)
app.get(/^(?!\/api).*/, (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Bangalore Pincode Explorer API running on http://localhost:${PORT}`);
});
