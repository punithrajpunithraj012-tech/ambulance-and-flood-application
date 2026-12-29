(() => {
  const LAT = 12.9716;
  const LON = 77.5946;
  const API = "https://api.open-meteo.com/v1/forecast";

  const style = document.createElement("style");
  style.textContent = `
    .amb-live { margin: 0 0 18px; padding: 20px; border: 1px solid var(--ln);
      border-radius: 15px; background: linear-gradient(130deg,var(--pn),var(--pn2)); }
    .amb-live-grid { display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:12px;margin-top:16px }
    .amb-live-stat { padding:13px;border:1px solid var(--ln);border-radius:10px }
    .amb-live-stat small { display:block;color:var(--mu);font-size:11px }
    .amb-live-stat strong { display:block;font-size:23px;margin-top:5px }
    .amb-live-meta { color:var(--mu);font-size:11px;margin-top:12px }
    .amb-live-dot { display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--lo);margin-right:7px }
  `;
  document.head.appendChild(style);

  let panel;

  function createPanel() {
    if (panel) return panel;
    panel = document.createElement("section");
    panel.className = "amb-live";
    panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap">
        <div>
          <div style="color:var(--em);font-size:10px;letter-spacing:1.5px;font-weight:700">AMBIFLO · LIVE WEATHER FEED</div>
          <h3 style="margin-top:5px">Bengaluru Weather Intelligence</h3>
        </div>
        <span id="amb-live-status" style="font-size:11px;color:var(--mu)">Connecting…</span>
      </div>
      <div class="amb-live-grid">
        <div class="amb-live-stat"><small>Temperature</small><strong id="amb-temp">—</strong></div>
        <div class="amb-live-stat"><small>Rainfall</small><strong id="amb-rain">—</strong></div>
        <div class="amb-live-stat"><small>Precipitation</small><strong id="amb-precip">—</strong></div>
        <div class="amb-live-stat"><small>Humidity</small><strong id="amb-humidity">—</strong></div>
        <div class="amb-live-stat"><small>Wind speed</small><strong id="amb-wind">—</strong></div>
      </div>
      <div class="amb-live-meta" id="amb-live-time">Fetching current weather-model data…</div>
      <div class="amb-live-meta">Source: Open-Meteo · Bengaluru coordinates · Weather-model data, not street-level flood sensors.</div>
    `;
    return panel;
  }

  async function updateWeather() {
    const target = createPanel();
    const status = target.querySelector("#amb-live-status");

    status.textContent = "Updating…";

    const params = new URLSearchParams({
      latitude: LAT,
      longitude: LON,
      current: "temperature_2m,relative_humidity_2m,precipitation,rain,wind_speed_10m",
      timezone: "Asia/Kolkata"
    });

    try {
      const response = await fetch(`${API}?${params}`, { cache: "no-store" });
      if (!response.ok) throw new Error(`Weather API returned ${response.status}`);

      const result = await response.json();
      const current = result.current;
      if (!current) throw new Error("No current weather data returned");

      target.querySelector("#amb-temp").textContent =
        `${current.temperature_2m} °C`;
      target.querySelector("#amb-rain").textContent =
        `${current.rain} mm`;
      target.querySelector("#amb-precip").textContent =
        `${current.precipitation} mm`;
      target.querySelector("#amb-humidity").textContent =
        `${current.relative_humidity_2m}%`;
      target.querySelector("#amb-wind").textContent =
        `${current.wind_speed_10m} km/h`;

      const time = new Date(current.time);
      target.querySelector("#amb-live-time").textContent =
        `Latest model reading: ${time.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}`;

      status.innerHTML = '<span class="amb-live-dot"></span>Weather feed connected';
    } catch (error) {
      status.textContent = "Weather feed unavailable";
      target.querySelector("#amb-live-time").textContent =
        `${error.message}. Please retry later.`;
    }
  }

  function mount() {
    const root = document.querySelector("#v");
    if (!root) return;

    const current = root.querySelector(".amb-live");
    if (current) return;

    root.prepend(createPanel());
  }

  const observer = new MutationObserver(mount);
  observer.observe(document.querySelector("#v"), { childList: true });

  mount();
  updateWeather();
  setInterval(updateWeather, 10 * 60 * 1000);
})();
