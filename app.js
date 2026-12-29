
/* ============================================
   AMBIFLO
   AI-POWERED URBAN FLOOD INTELLIGENCE
   Predict. Protect. Prioritize.
   ============================================ */

const $ = (s) => document.querySelector(s);

const NAV = [
  ["home", "Home", "M3 12l9-8 9 8v8H3z"],
  ["map", "Live Map", "M9 4l6 2 6-2v14l-6 2-6-2-6 2V6z"],
  ["emergency", "Emergency", "M12 3v18M3 12h18"],
  ["report", "Report", "M12 5v14M5 12h14"]
];

const ZONES = {
  Whitefield: { x: 700, y: 110, history: .15 },
  Indiranagar: { x: 320, y: 140, history: .30 },
  Marathahalli: { x: 570, y: 250, history: .50 },
  Koramangala: { x: 290, y: 360, history: .60 }
};

const NODES = {
  W: [700, 110, "Whitefield"],
  M: [570, 250, "Marathahalli"],
  I: [320, 140, "Indiranagar"],
  K: [290, 360, "Koramangala"],
  J1: [450, 190, "Signal J1"],
  J2: [440, 320, "Signal J2"],
  J3: [580, 120, "Signal J3"],
  H: [360, 400, "Demo Hospital"]
};

const BASE_CONGESTION = [
  .35, .55, .25, .60, .50, .45,
  .30, .40, .30, .20, .25, .50
];

const EDGES = [
  ["W", "J3"], ["W", "M"], ["J3", "J1"],
  ["M", "J1"], ["M", "J2"], ["J1", "I"],
  ["J1", "J2"], ["I", "K"], ["J2", "K"],
  ["J2", "H"], ["K", "H"], ["I", "J2"]
].map(([a, b], i) => ({
  a,
  b,
  length: Math.hypot(
    NODES[a][0] - NODES[b][0],
    NODES[a][1] - NODES[b][1]
  ) * .012,
  congestion: BASE_CONGESTION[i]
}));

const STATE = {
  view: "home",
  rain: 0,
  incident: null,
  alerts: [],
  activity: [],
  reports: [],
  filter: "All",
  theme: "dark",
  zones: {},
  rainHistory: [3, 5, 2, 0, 4, 6, 8, 5, 3, 2, 4, 3]
};

const COLORS = {
  Low: "var(--lo)",
  Moderate: "var(--mo)",
  High: "var(--hi)",
  Critical: "var(--cr)"
};

const escapeHTML = (value) =>
  String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);

/* ============================================
   INITIALIZATION
   ============================================ */

function logActivity(message) {
  const time = new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });

  STATE.activity.unshift({ time, message });
  STATE.activity = STATE.activity.slice(0, 15);
}

function addAlert(type, severity, message, action) {
  STATE.alerts.unshift({
    id: Date.now() + Math.random(),
    type,
    severity,
    message,
    action,
    time: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    }),
    read: false
  });

  STATE.alerts = STATE.alerts.slice(0, 30);
}

function resetSimulation() {
  EDGES.forEach((edge, i) => {
    edge.congestion = BASE_CONGESTION[i];
  });

  STATE.rain = 0;
  STATE.incident = null;
  STATE.alerts = [];
  STATE.activity = [];
  STATE.reports = [];

  Object.keys(ZONES).forEach(zone => {
    STATE.zones[zone] = {
      rain: 0,
      water: .4 + ZONES[zone].history * .3,
      drain: .25 + ZONES[zone].history * .2,
      score: 0,
      risk: "Low"
    };
  });

  STATE.rainHistory = [3, 5, 2, 0, 4, 6, 8, 5, 3, 2, 4, 3];

  calculateFloodRisk(true);
  logActivity("AMBIFLO simulation initialized");
}

/* ============================================
   FLOOD INTELLIGENCE
   Transparent weighted demonstration model
   ============================================ */

function floodScore(zone) {
  const data = STATE.zones[zone];
  const history = ZONES[zone].history;

  return Math.min(
    1,
    .4 * Math.min(1, data.rain / 70) +
    .3 * Math.min(1, data.water / 3.2) +
    .2 * data.drain +
    .1 * history
  );
}

function riskClass(score) {
  if (score < .30) return "Low";
  if (score < .55) return "Moderate";
  if (score < .78) return "High";
  return "Critical";
}

function calculateFloodRisk(quiet = false) {
  Object.keys(ZONES).forEach(zone => {
    const data = STATE.zones[zone];
    const previous = data.risk;

    data.score = floodScore(zone);
    data.risk = riskClass(data.score);

    if (
      !quiet &&
      previous !== data.risk &&
      ["High", "Critical"].includes(data.risk)
    ) {
      const action = data.risk === "Critical"
        ? "Consider emergency pumps, underpass closures and public warnings."
        : "Inspect drains and prepare flood-response resources.";

      addAlert(
        "Flood",
        data.risk,
        `${zone} flood risk increased to ${data.risk}.`,
        action
      );

      logActivity(`${zone} flood risk changed to ${data.risk}`);
    }
  });
}

function simulateRain() {
  STATE.rain++;

  Object.keys(ZONES).forEach(zone => {
    const data = STATE.zones[zone];
    const factor = 1 + ZONES[zone].history;

    data.rain = Math.min(
      95,
      data.rain + (18 + STATE.rain * 6) * factor * .6
    );

    data.water = Math.min(3.6, data.water + .45 * factor);
    data.drain = Math.min(1, data.drain + .14 * factor);
  });

  STATE.rainHistory.push(STATE.zones.Koramangala.rain / 3);
  STATE.rainHistory.shift();

  EDGES.forEach(edge => {
    edge.congestion = Math.min(1, edge.congestion + .10);
  });

  calculateFloodRisk();
  logActivity("Heavy rainfall simulation completed");

  addAlert(
    "Flood",
    "Moderate",
    "Rainfall readings have increased across monitored zones.",
    "Review flood-risk zones and inspect drainage conditions."
  );

  render();
}

function clearRain() {
  Object.keys(ZONES).forEach(zone => {
    const history = ZONES[zone].history;

    STATE.zones[zone].rain = 0;
    STATE.zones[zone].water = .4 + history * .3;
    STATE.zones[zone].drain = .25 + history * .2;
  });

  STATE.rain = 0;

  EDGES.forEach((edge, i) => {
    edge.congestion = BASE_CONGESTION[i];
  });

  calculateFloodRisk(true);
  logActivity("Simulated rainfall readings reset");
  render();
}

/* ============================================
   ROUTE INTELLIGENCE
   Dijkstra congestion-weighted route search
   ============================================ */

function travelTime(edge, priority = false) {
  const delay = 1 + 2.2 * edge.congestion *
    (priority ? .45 : 1);

  return edge.length / 40 * 60 * delay;
}

function calculateRoute(start, destination, priority = false) {
  const distances = {};
  const previous = {};
  const remaining = new Set(Object.keys(NODES));

  Object.keys(NODES).forEach(node => {
    distances[node] = Infinity;
  });

  distances[start] = 0;

  while (remaining.size) {
    let current = null;

    remaining.forEach(node => {
      if (
        current === null ||
        distances[node] < distances[current]
      ) {
        current = node;
      }
    });

    if (current === null || distances[current] === Infinity) break;

    remaining.delete(current);

    if (current === destination) break;

    EDGES.forEach(edge => {
      const next = edge.a === current
        ? edge.b
        : edge.b === current
          ? edge.a
          : null;

      if (!next || !remaining.has(next)) return;

      const cost = travelTime(edge, priority);

      if (distances[current] + cost < distances[next]) {
        distances[next] = distances[current] + cost;
        previous[next] = { node: current, edge };
      }
    });
  }

  if (start !== destination && !previous[destination]) {
    return { path: [], edges: [], time: Infinity, distance: 0 };
  }

  const path = [destination];
  const edges = [];
  let current = destination;

  while (current !== start) {
    const step = previous[current];
    if (!step) break;

    edges.push(step.edge);
    current = step.node;
    path.unshift(current);
  }

  edges.reverse();

  return {
    path,
    edges,
    time: edges.reduce(
      (total, edge) => total + travelTime(edge, priority),
      0
    ),
    distance: edges.reduce(
      (total, edge) => total + edge.length,
      0
    )
  };
}

function simulateEmergency() {
  EDGES.forEach(edge => {
    edge.congestion = Math.min(
      1,
      edge.congestion + .15 * Math.random()
    );
  });

  const priorityRoute = calculateRoute("W", "H", true);
  const normalRoute = calculateRoute("W", "H", false);

  const signals = priorityRoute.path.filter(node =>
    node.startsWith("J")
  );

  const incident = {
    id: "AMB-" + (1000 + Math.floor(Math.random() * 9000)),
    from: "Whitefield",
    to: "Demo Hospital, Koramangala",
    route: priorityRoute,
    normal: normalRoute,
    signals,
    status: "Simulated emergency"
  };

  STATE.incident = incident;

  addAlert(
    "Emergency",
    "High",
    `Ambulance ${incident.id}: recommended route calculated.`,
    `Review traffic priority at ${signals.join(", ") || "nearby junctions"}.`
  );

  logActivity(`Emergency ${incident.id} route calculated`);

  render();
}

/* ============================================
   MAP VISUALIZATION
   ============================================ */

function mapSVG(options = {}) {
  let svg = `
    <svg class="map"
      viewBox="0 0 800 480"
      role="img"
      aria-label="Illustrative Bengaluru smart city map">

      <defs>
        <pattern id="mapgrid" width="40" height="40"
          patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40"
            fill="none"
            stroke="var(--ln)"
            stroke-width=".6"/>
        </pattern>
      </defs>

      <rect width="800" height="480"
        fill="var(--pn2)"/>

      <rect width="800" height="480"
        fill="url(#mapgrid)"/>
  `;

  if (options.flood !== false) {
    Object.keys(ZONES).forEach(zone => {
      const point = ZONES[zone];
      const data = STATE.zones[zone];
      const color = COLORS[data.risk];
      const radius = 45 + data.score * 45;

      svg += `
        <circle cx="${point.x}" cy="${point.y}"
          r="${radius}"
          fill="${color}" opacity=".13"/>

        <circle cx="${point.x}" cy="${point.y}"
          r="${radius}"
          fill="none"
          stroke="${color}"
          stroke-dasharray="5 5"
          opacity=".75"/>
      `;
    });
  }

  if (options.traffic !== false) {
    EDGES.forEach(edge => {
      const color = edge.congestion < .4
        ? "var(--lo)"
        : edge.congestion < .7
          ? "var(--mo)"
          : "var(--cr)";

      svg += `
        <line
          x1="${NODES[edge.a][0]}"
          y1="${NODES[edge.a][1]}"
          x2="${NODES[edge.b][0]}"
          y2="${NODES[edge.b][1]}"
          stroke="${color}"
          stroke-width="6"
          stroke-linecap="round"
          opacity=".8"/>
      `;
    });
  }

  const incident = STATE.incident;

  if (
    incident &&
    options.route !== false &&
    incident.route.path.length
  ) {
    const points = incident.route.path
      .map(node => `${NODES[node][0]},${NODES[node][1]}`)
      .join(" ");

    svg += `
      <polyline points="${points}"
        fill="none"
        stroke="var(--bl)"
        stroke-width="5"
        stroke-dasharray="10 7"
        stroke-linecap="round"/>
    `;
  }

  Object.keys(NODES).forEach(node => {
    const [x, y, name] = NODES[node];
    const signal = node.startsWith("J");
    const hospital = node === "H";

    svg += `
      <circle cx="${x}" cy="${y}"
        r="${hospital ? 9 : signal ? 6 : 8}"
        fill="${hospital ? "var(--cr)" : signal ? "var(--go)" : "var(--pn)"}"
        stroke="var(--tx)"
        stroke-width="2"/>

      <text x="${x + 12}" y="${y + 4}"
        font-size="12"
        fill="var(--tx)"
        font-family="Inter">
        ${name}
      </text>
    `;
  });

  if (options.flood !== false) {
    Object.keys(ZONES).forEach(zone => {
      const point = ZONES[zone];
      const data = STATE.zones[zone];

      svg += `
        <text x="${point.x}"
          y="${point.y - 53}"
          text-anchor="middle"
          font-size="12"
          font-weight="700"
          fill="${COLORS[data.risk]}">
          ${data.risk}
        </text>
      `;
    });
  }

  svg += `</svg>`;

  svg += `
    <div class="sw">
      <span><i style="background:var(--lo)"></i>Normal traffic</span>
      <span><i style="background:var(--mo)"></i>Moderate traffic</span>
      <span><i style="background:var(--cr)"></i>Congestion</span>
      <span><i style="background:var(--bl)"></i>Ambulance route</span>
    </div>

    <p class="ks">
      Illustrative Bengaluru road network.
      Locations and readings are simulated, not live GPS data.
    </p>
  `;

  return svg;
}

/* ============================================
   SHARED UI COMPONENTS
   ============================================ */

function chip(risk) {
  return `<span class="chip ${risk}">${risk}</span>`;
}

function progressBar(label, value, color, suffix = "") {
  return `
    <div style="margin:12px 0">
      <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:6px;font-size:12px">
        <span>${escapeHTML(label)}</span>
        <span>${escapeHTML(suffix || value)}</span>
      </div>
      <div class="bar">
        <i style="width:${Math.max(0, Math.min(100, value * 100))}%;background:${color}"></i>
      </div>
    </div>
  `;
}

function alertList(alerts) {
  if (!alerts.length) {
    return `<p class="ks">No alerts at the moment. Run a simulation to generate alerts.</p>`;
  }

  return alerts.map(alert => `
    <div class="al ${alert.read ? "rd" : ""}">
      <div class="b"
        style="background:${COLORS[alert.severity] || "var(--em)"}">
      </div>

      <div style="flex:1;min-width:0">
        <b>${escapeHTML(alert.message)}</b>
        <div class="ks">
          ${escapeHTML(alert.time)} · ${escapeHTML(alert.type)}
        </div>
        <div class="ks">
          Suggested action: ${escapeHTML(alert.action)}
        </div>
      </div>

      ${alert.read ? "" : `
        <button class="btn" data-action="read-alert"
          data-id="${alert.id}">
          Read
        </button>
      `}
    </div>
  `).join("");
}

function activityList() {
  return STATE.activity.slice(0, 6).map(item => `
    <div class="al">
      <span class="ks">${escapeHTML(item.time)}</span>
      <span>${escapeHTML(item.message)}</span>
    </div>
  `).join("") || `<p class="ks">No activity recorded yet.</p>`;
}

function routeSummary() {
  const incident = STATE.incident;

  if (!incident) {
    return `<p class="ks">No simulated emergency is active. Start an emergency simulation to calculate a route.</p>`;
  }

  const route = incident.route;

  return `
    <table>
      <tr><th>Incident ID</th><td>${escapeHTML(incident.id)}</td></tr>
      <tr><th>Origin</th><td>${incident.from}</td></tr>
      <tr><th>Destination</th><td>${incident.to}</td></tr>
      <tr><th>Distance</th><td>${route.distance.toFixed(1)} km</td></tr>
      <tr><th>Priority ETA</th><td><b>${route.time.toFixed(1)} min</b></td></tr>
      <tr><th>Standard ETA</th><td>${incident.normal.time.toFixed(1)} min</td></tr>
      <tr><th>Priority junctions</th><td>${incident.signals.join(", ") || "None"}</td></tr>
    </table>
  `;
}

/* ============================================
   HOME DASHBOARD
   ============================================ */

function homeView() {
  const zones = Object.keys(ZONES);
  const highest = zones.reduce((a, b) =>
    STATE.zones[a].score > STATE.zones[b].score ? a : b
  );

  const averageTraffic = EDGES.reduce(
    (total, edge) => total + edge.congestion,
    0
  ) / EDGES.length;

  const unread = STATE.alerts.filter(alert => !alert.read).length;

  return `
    <div class="g g4">

      <div class="pn">
        <div class="ks">Emergency incidents</div>
        <div class="k">${STATE.incident ? 1 : 0}</div>
        <div class="ks">Simulated incidents</div>
      </div>

      <div class="pn">
        <div class="ks">Monitored flood zones</div>
        <div class="k">04</div>
        <div class="ks">Demonstration zones</div>
      </div>

      <div class="pn">
        <div class="ks">Average road congestion</div>
        <div class="k">${(averageTraffic * 100).toFixed(0)}%</div>
        <div class="ks">Simulated road network</div>
      </div>

      <div class="pn">
        <div class="ks">Highest flood risk</div>
        <div class="k" style="color:${COLORS[STATE.zones[highest].risk]}">
          ${STATE.zones[highest].risk}
        </div>
        <div class="ks">${highest}</div>
      </div>

    </div>

    <div class="g g3" style="margin-top:17px">

      <div class="pn">
        <h3>
          Bengaluru city overview
          <button class="btn p" data-action="emergency"
            style="margin-left:auto">
            Simulate Emergency
          </button>
        </h3>

        ${mapSVG()}
      </div>

      <div class="pn">
        <h3>Flood intelligence</h3>

        ${zones
          .sort((a, b) => STATE.zones[b].score - STATE.zones[a].score)
          .map(zone => `
            <div class="al">
              <div style="flex:1">
                <b>${zone}</b>
                <div class="ks">Risk score: ${STATE.zones[zone].score.toFixed(2)}</div>
              </div>
              ${chip(STATE.zones[zone].risk)}
            </div>
          `).join("")}

        <button class="btn" data-view="map" style="margin-top:13px">
          Explore city map →
        </button>
      </div>

    </div>

    <div class="g g2" style="margin-top:17px">

      <div class="pn">
        <h3>Recent alerts (${unread} unread)</h3>
        ${alertList(STATE.alerts.slice(0, 5))}
      </div>

      <div class="pn">
        <h3>Recent activity</h3>
        ${activityList()}
      </div>

    </div>

    <div class="g g2" style="margin-top:17px">

      <div class="pn">
        <h3>Quick actions</h3>

        <div class="tabs">
          <button class="btn p" data-action="rain">
            Simulate Heavy Rain
          </button>

          <button class="btn" data-action="emergency">
            Test Ambulance Route
          </button>

          <button class="btn" data-view="report">
            Report Flooding
          </button>
        </div>
      </div>

      <div class="pn">
        <h3>About AMBIFLO</h3>
        <p>
          An urban intelligence prototype combining flood-risk
          estimation and emergency vehicle route prioritization.
        </p>
        <p class="ks">
          Predict. Protect. Prioritize.
        </p>
      </div>

    </div>
  `;
}

/* ============================================
   LIVE MAP
   ============================================ */

function mapView() {
  return `
    <div class="pn">

      <div class="tabs">
        <button class="btn p" data-action="rain">
          Simulate Rainfall
        </button>

        <button class="btn" data-action="emergency">
          Simulate Ambulance
        </button>

        <select id="map-layer" aria-label="Map layers">
          <option value="all">All layers</option>
          <option value="traffic">Traffic only</option>
          <option value="flood">Flood only</option>
        </select>
      </div>

      <div id="map-container">
        ${mapSVG()}
      </div>

    </div>

    <div class="g g2" style="margin-top:17px">

      <div class="pn">
        <h3>Flood zone information</h3>

        ${Object.keys(ZONES).map(zone => `
          <div class="al">
            <div style="flex:1">
              <b>${zone}</b>
              <div class="ks">
                Rainfall: ${STATE.zones[zone].rain.toFixed(1)} mm/hr
                · Water: ${STATE.zones[zone].water.toFixed(1)} m
              </div>
            </div>
            ${chip(STATE.zones[zone].risk)}
          </div>
        `).join("")}
      </div>

      <div class="pn">
        <h3>Emergency route status</h3>
        ${routeSummary()}
      </div>

    </div>
  `;
}

/* ============================================
   RESCUETONE
   Browser-generated emergency sound and voice
   ============================================ */

function playRescueTone() {
  try {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) {
      alert("Sound is not supported by this browser.");
      return;
    }

    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = "sawtooth";
    oscillator.frequency.setValueAtTime(650, context.currentTime);
    oscillator.frequency.setValueAtTime(900, context.currentTime + .35);
    oscillator.frequency.setValueAtTime(650, context.currentTime + .7);
    oscillator.frequency.setValueAtTime(900, context.currentTime + 1.05);

    gain.gain.setValueAtTime(.0001, context.currentTime);
    gain.gain.linearRampToValueAtTime(.15, context.currentTime + .05);
    gain.gain.setValueAtTime(.15, context.currentTime + 1.4);
    gain.gain.linearRampToValueAtTime(.0001, context.currentTime + 1.6);

    oscillator.connect(gain);
    gain.connect(context.destination);

    oscillator.start();
    oscillator.stop(context.currentTime + 1.7);

    logActivity("RescueTone demonstration played");

    oscillator.onended = () => context.close();

  } catch (error) {
    alert("Unable to play the demonstration sound.");
  }
}

function playVoiceAlert() {
  if (!("speechSynthesis" in window)) {
    alert("Voice alerts are not supported in this browser.");
    return;
  }

  window.speechSynthesis.cancel();

  const message = new SpeechSynthesisUtterance(
    "Attention. Emergency vehicle approaching. " +
    "Please keep the route clear and allow the ambulance to pass. " +
    "This is an AMBIFLO demonstration alert."
  );

  message.rate = .9;
  message.pitch = 1;
  message.volume = 1;

  window.speechSynthesis.speak(message);

  logActivity("RescueTone voice demonstration played");
}

/* ============================================
   RESCUELINK
   Creates a draft for authorized traffic control
   Does not send or dispatch automatically
   ============================================ */

function rescueLinkMessage() {
  const incident = STATE.incident;

  if (!incident) {
    alert("First simulate an emergency to generate an incident.");
    return;
  }

  const message = [
    "AMBIFLO — EMERGENCY ROUTE NOTIFICATION",
    "",
    `Incident ID: ${incident.id}`,
    `Origin: ${incident.from}`,
    `Destination: ${incident.to}`,
    `Recommended route: ${incident.route.path.map(node => NODES[node][2]).join(" -> ")}`,
    `Estimated journey time: ${incident.route.time.toFixed(1)} minutes`,
    `Suggested junction review: ${incident.signals.join(", ") || "Not specified"}`,
    "",
    "REQUEST: Please review traffic conditions and consider appropriate assistance for this emergency vehicle.",
    "",
    "This is a demonstration message. Verify the incident and use an authorized communication channel. No signal control or dispatch has been performed by AMBIFLO."
  ].join("\n");

  const fallbackCopy = () => {
    const area = document.createElement("textarea");
    area.value = message;
    document.body.appendChild(area);
    area.select();

    try {
      document.execCommand("copy");
      alert("RescueLink draft copied.");
    } catch {
      alert("Copy was unavailable. Please copy the draft manually.");
    }

    area.remove();
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(message)
      .then(() => alert("RescueLink draft copied."))
      .catch(fallbackCopy);
  } else {
    fallbackCopy();
  }

  logActivity("RescueLink notification draft created");
}

/* ============================================
   EMERGENCY RESPONSE
   ============================================ */

function emergencyView() {
  const incident = STATE.incident;

  return `
    <div class="pn">

      <h3>Emergency response centre</h3>

      <p class="ks">
        Demonstration ambulance route calculation using
        traffic-weighted route intelligence.
      </p>

      <div class="tabs">
        <button class="btn p" data-action="emergency">
          + Simulate Emergency
        </button>

        <button class="btn" data-action="tone">
          Play RescueTone
        </button>

        <button class="btn" data-action="voice">
          Voice Alert
        </button>

        <button class="btn d" data-action="rescue-link">
          Create RescueLink
        </button>
      </div>

      <div class="flow">
        ${[
          "GPS input",
          "Traffic analysis",
          "Route calculation",
          "Priority recommendation",
          "Emergency notification"
        ].map((step, index) => `
          <span class="${incident ? "on" : ""}">
            ${step}
          </span>
        `).join("")}
      </div>

    </div>

    <div class="g g3" style="margin-top:17px">

      <div class="pn">
        <h3>Recommended ambulance route</h3>
        ${mapSVG({ flood: false })}
      </div>

      <div class="pn">
        <h3>Incident information</h3>

        ${incident ? routeSummary() : `
          <p class="ks">
            No emergency simulation has been started.
            Use the button above to generate an incident.
          </p>
        `}
      </div>

    </div>

    <div class="g g2" style="margin-top:17px">

      <div class="pn">
        <h3>RescueTone</h3>

        <p>
          A browser-generated sound and spoken warning
          demonstrating how an emergency alert could work.
        </p>

        <div class="tabs">
          <button class="btn p" data-action="tone">
            Play alert sound
          </button>

          <button class="btn" data-action="voice">
            Play voice warning
          </button>
        </div>

        <p class="ks">
          Sound plays only on this device after user interaction.
        </p>
      </div>

      <div class="pn">
        <h3>RescueLink</h3>

        <p>
          Prepare a structured emergency notification
          for an authorized traffic-control team.
        </p>

        <button class="btn d" data-action="rescue-link">
          Generate notification draft
        </button>

        <p class="ks">
          This prototype does not send messages, place calls,
          contact traffic booths or control traffic signals.
        </p>
      </div>

    </div>

    <div class="pn" style="margin-top:17px">
      <h3>Emergency activity</h3>
      ${activityList()}
    </div>
  `;
}

/* ============================================
   CITIZEN REPORTING
   Local demonstration reports only
   ============================================ */

function reportView() {
  return `
    <div class="g g2">

      <div class="pn">
        <h3>Report a city issue</h3>

        <p class="ks">
          Submit a demonstration report about flooding
          or a blocked road.
        </p>

        <form id="report-form">

          <label for="report-type">Issue type</label>
          <select id="report-type" required
            style="display:block;width:100%;margin:7px 0 15px">
            <option value="Flooding">Urban flooding</option>
            <option value="Waterlogging">Waterlogging</option>
            <option value="Blocked road">Blocked road</option>
            <option value="Drainage issue">Drainage issue</option>
            <option value="Traffic obstruction">Traffic obstruction</option>
          </select>

          <label for="report-location">Location / landmark</label>
          <input id="report-location"
            type="text"
            maxlength="100"
            placeholder="Example: Near Marathahalli bridge"
            required
            style="display:block;width:100%;margin:7px 0 15px">

          <label for="report-severity">Severity</label>
          <select id="report-severity" required
            style="display:block;width:100%;margin:7px 0 15px">
            <option value="Low">Low</option>
            <option value="Moderate">Moderate</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>

          <label for="report-details">Additional details</label>
          <textarea id="report-details"
            maxlength="500"
            rows="4"
            placeholder="Describe the situation..."
            style="display:block;width:100%;margin:7px 0 15px;resize:vertical"></textarea>

          <button class="btn p" type="submit">
            Submit demonstration report
          </button>

        </form>

        <p class="ks" style="margin-top:13px">
          Reports are stored temporarily in this browser session.
          They are not sent to municipal authorities or emergency services.
        </p>
      </div>

      <div class="pn">
        <h3>Community reporting</h3>

        <div class="k">${STATE.reports.length}</div>
        <div class="ks">Reports submitted in this session</div>

        <div style="margin-top:22px">
          <h3>Reporting guidelines</h3>

          <div class="al">
            <span class="status-indicator"></span>
            <span>Provide a recognizable location or landmark.</span>
          </div>

          <div class="al">
            <span class="status-indicator"></span>
            <span>Select the severity that best describes the situation.</span>
          </div>

          <div class="al">
            <span class="status-indicator"></span>
            <span>Never enter personal or sensitive information.</span>
          </div>

          <div class="al">
            <span class="status-indicator"></span>
            <span>For immediate danger, contact the appropriate emergency services directly.</span>
          </div>
        </div>
      </div>

    </div>

    <div class="pn" style="margin-top:17px">
      <h3>Recent community reports</h3>

      ${STATE.reports.length
        ? STATE.reports.map(report => `
          <div class="al">
            <div class="b"
              style="background:${COLORS[report.severity]}">
            </div>

            <div style="flex:1">
              <b>${escapeHTML(report.type)}</b>
              <div class="ks">
                ${escapeHTML(report.location)}
                · ${escapeHTML(report.time)}
              </div>
              <div class="ks">
                ${escapeHTML(report.details || "No additional details")}
              </div>
            </div>

            ${chip(report.severity)}
          </div>
        `).join("")
        : `<p class="ks">No reports submitted yet.</p>`
      }

    </div>
  `;
}

function submitReport(event) {
  event.preventDefault();

  const type = $("#report-type").value;
  const location = $("#report-location").value.trim();
  const severity = $("#report-severity").value;
  const details = $("#report-details").value.trim();

  if (!location) {
    alert("Please enter a location.");
    return;
  }

  STATE.reports.unshift({
    type,
    location,
    severity,
    details,
    time: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    })
  });

  addAlert(
    "Community",
    severity,
    `${type} reported near ${location}.`,
    "Review this locally submitted demonstration report."
  );

  logActivity(`Community report submitted: ${type}`);

  render();
}

/* ============================================
   MAIN NAVIGATION AND RENDERING
   ============================================ */

const VIEWS = {
  home: homeView,
  map: mapView,
  emergency: emergencyView,
  report: reportView
};

function renderNavigation() {
  const unread = STATE.alerts.filter(alert => !alert.read).length;

  $("#links").innerHTML = NAV.map(item => `
    <button class="nb ${STATE.view === item[0] ? "on" : ""}"
      data-view="${item[0]}">

      <svg width="19" height="19"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round">

        <path d="${item[2]}"/>
      </svg>

      <span class="t">${item[1]}</span>

      ${item[0] === "home" && unread
        ? `<span class="badge t">${unread}</span>`
        : ""
      }

    </button>
  `).join("");
}

function updateDate() {
  const element = $("#current-date");

  if (element) {
    element.textContent = new Date().toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }
}

function render() {
  const title = NAV.find(item => item[0] === STATE.view);

  $("#ttl").textContent = title ? title[1] : "Home";

  $("#v").innerHTML = VIEWS[STATE.view]();

  renderNavigation();
  updateDate();

  const layer = $("#map-layer");

  if (layer) {
    layer.addEventListener("change", () => {
      const value = layer.value;
      const options = value === "traffic"
        ? { flood: false }
        : value === "flood"
          ? { traffic: false, route: false }
          : {};

      $("#map-container").innerHTML = mapSVG(options);
    });
  }

  const form = $("#report-form");

  if (form) {
    form.addEventListener("submit", submitReport);
  }
}

function navigate(view) {
  if (!VIEWS[view]) return;

  STATE.view = view;
  render();
}

/* ============================================
   USER INTERACTIONS
   ============================================ */

document.addEventListener("click", event => {
  const button = event.target.closest("button");

  if (!button) return;

  const action = button.dataset.action;
  const view = button.dataset.view;
  const id = button.dataset.id;

  if (view) {
    navigate(view);
    return;
  }

  switch (action) {
    case "rain":
      simulateRain();
      break;

    case "dry":
      clearRain();
      break;

    case "emergency":
      simulateEmergency();
      break;

    case "tone":
      playRescueTone();
      break;

    case "voice":
      playVoiceAlert();
      break;

    case "rescue-link":
      rescueLinkMessage();
      break;

    case "read-alert":
      STATE.alerts.forEach(alert => {
        if (String(alert.id) === id) {
          alert.read = true;
        }
      });

      render();
      break;

    case "reset":
      resetSimulation();
      render();
      break;

    case "theme":
      toggleTheme();
      break;
  }

  if (button.id === "col") {
    $("#nav").classList.toggle("c");
  }
});

/* ============================================
   THEME
   ============================================ */

function toggleTheme() {
  const root = document.documentElement;

  STATE.theme = STATE.theme === "dark" ? "light" : "dark";

  root.dataset.theme = STATE.theme;

  logActivity(`Appearance changed to ${STATE.theme} mode`);
}

/* ============================================
   START APPLICATION
   ============================================ */

resetSimulation();
render();

console.log("AMBIFLO initialized successfully.");
console.log("Demonstration mode: no live city integrations.");
