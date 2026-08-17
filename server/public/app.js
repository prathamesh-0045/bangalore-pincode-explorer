// Bangalore Pincode Explorer — frontend
// Talks to the same-origin /api endpoints exposed by server.js

const grid = document.getElementById("grid");
const emptyState = document.getElementById("empty-state");
const loadingState = document.getElementById("loading-state");
const searchInput = document.getElementById("search-input");
const resultCount = document.getElementById("result-count");
const zoneTabs = document.getElementById("zone-tabs");

let activeZone = "";
let debounceTimer = null;

function zoneAbbrev(zone) {
  return zone.slice(0, 4).toUpperCase();
}

function cardHTML(entry) {
  return `
    <article class="card" tabindex="0" aria-label="${entry.area}, PIN ${entry.pincode}">
      <div class="card-top">
        <span class="card-pin">${entry.pincode}</span>
        <span class="card-zone">${zoneAbbrev(entry.zone)}</span>
      </div>
      <h2 class="card-area">${entry.area}</h2>
      ${entry.landmark ? `<p class="card-landmark">${entry.landmark}</p>` : ""}
    </article>
  `;
}

async function fetchZones() {
  try {
    const res = await fetch("/api/zones");
    const zones = await res.json();
    zones.forEach((zone) => {
      const btn = document.createElement("button");
      btn.className = "zone-tab";
      btn.dataset.zone = zone;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", "false");
      btn.textContent = zone;
      zoneTabs.appendChild(btn);
    });
  } catch (err) {
    console.error("Could not load zones", err);
  }
}

async function fetchAndRender() {
  loadingState.hidden = false;
  emptyState.hidden = true;
  grid.innerHTML = "";

  const params = new URLSearchParams();
  if (activeZone) params.set("zone", activeZone);
  if (searchInput.value.trim()) params.set("q", searchInput.value.trim());

  try {
    const res = await fetch(`/api/pincodes?${params.toString()}`);
    const { count, results } = await res.json();

    loadingState.hidden = true;
    resultCount.textContent = `${count} ${count === 1 ? "result" : "results"}`;

    if (count === 0) {
      emptyState.hidden = false;
      return;
    }

    grid.innerHTML = results.map(cardHTML).join("");
  } catch (err) {
    loadingState.textContent = "Couldn't reach the API. Is the server running?";
    console.error(err);
  }
}

searchInput.addEventListener("input", () => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(fetchAndRender, 200);
});

document.getElementById("search-form").addEventListener("submit", (e) => {
  e.preventDefault();
  fetchAndRender();
});

zoneTabs.addEventListener("click", (e) => {
  const btn = e.target.closest(".zone-tab");
  if (!btn) return;

  [...zoneTabs.children].forEach((el) => {
    el.classList.remove("is-active");
    el.setAttribute("aria-selected", "false");
  });
  btn.classList.add("is-active");
  btn.setAttribute("aria-selected", "true");

  activeZone = btn.dataset.zone || "";
  fetchAndRender();
});

(async function init() {
  await fetchZones();
  await fetchAndRender();
})();
