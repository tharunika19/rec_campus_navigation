// Rajalakshmi Engineering College (REC), Rajalakshmi Nagar, Thandalam, Chennai - 602105
// Coordinates traced from Google Maps:
// https://www.google.co.in/maps/place/Rajalakshmi+Engineering+College/@13.0085807,80.003401,17.37z
// The most distinctive campus feature is the LAKE on the south-west portion.

export type Building = {
  id: string;
  name: string;
  shortName: string;
  category: "academic" | "library" | "dorm" | "dining" | "sports" | "admin" | "landmark";
  lat: number;
  lng: number;
  width: number;
  height: number;
  description: string;
  x: number;
  y: number;
};

export type Waypoint = { id: string; lat: number; lng: number; x: number; y: number };

export const MAP_W = 1000;
export const MAP_H = 700;
const BOUNDS = { minLat: 13.0072, maxLat: 13.0104, minLng: 80.0018, maxLng: 80.0058 };

function project(lat: number, lng: number) {
  const x = ((lng - BOUNDS.minLng) / (BOUNDS.maxLng - BOUNDS.minLng)) * MAP_W;
  const y = ((BOUNDS.maxLat - lat) / (BOUNDS.maxLat - BOUNDS.minLat)) * MAP_H;
  return { x, y };
}

// Building coords sampled from the Google Maps reference image.
const RAW_BUILDINGS: Omit<Building, "x" | "y">[] = [
  // North
  { id: "main-gate",     name: "REC Main Gate",                            shortName: "Main Gate",  category: "landmark", lat: 13.00982, lng: 80.00275, width: 110, height: 40, description: "Main entrance to Rajalakshmi Engineering College, on the north side." },

  // North-central cluster
  { id: "dominos",       name: "Domino's Pizza (REC)",                     shortName: "Domino's",   category: "dining",   lat: 13.00942, lng: 80.00335, width: 100, height: 36, description: "Domino's Pizza outlet inside campus." },
  { id: "workshop",      name: "Workshop Block",                           shortName: "Workshop",   category: "academic", lat: 13.00922, lng: 80.00360, width: 130, height: 44, description: "Mechanical workshops, foundry & CAD lab." },
  { id: "ece",           name: "ECE Block",                                shortName: "ECE",        category: "academic", lat: 13.00922, lng: 80.00405, width: 120, height: 40, description: "ECE department & associated labs." },
  { id: "main-block",    name: "REC Main Building (Admin)",                shortName: "Main Bldg",  category: "admin",    lat: 13.00900, lng: 80.00385, width: 140, height: 42, description: "Administrative block & Principal's office." },

  // Central
  { id: "main-rec",      name: "Rajalakshmi Engineering College (Central)",shortName: "REC",        category: "landmark", lat: 13.00890, lng: 80.00405, width: 130, height: 50, description: "Central courtyard / main campus marker." },
  { id: "icici-bank",    name: "ICICI Bank (REC)",                         shortName: "ICICI",      category: "admin",    lat: 13.00882, lng: 80.00370, width: 90,  height: 36, description: "ICICI Bank branch inside campus." },
  { id: "rec-park",      name: "REC Park",                                 shortName: "REC Park",   category: "landmark", lat: 13.00935, lng: 80.00440, width: 110, height: 40, description: "Landscaped park inside campus." },
  { id: "rec-cafe",      name: "REC Cafe",                                 shortName: "REC Cafe",   category: "dining",   lat: 13.00905, lng: 80.00428, width: 100, height: 36, description: "REC Cafe — popular student spot." },
  { id: "hut-cafe",      name: "Hut Cafe",                                 shortName: "Hut Cafe",   category: "dining",   lat: 13.00875, lng: 80.00425, width: 100, height: 36, description: "Hut Cafe — open-air dining." },

  // East
  { id: "basketball",    name: "REC Basket Ball Court",                    shortName: "B-Ball",     category: "sports",   lat: 13.00895, lng: 80.00455, width: 110, height: 42, description: "Outdoor basketball court." },
  { id: "ground",        name: "REC Sports Ground",                        shortName: "Ground",     category: "sports",   lat: 13.00895, lng: 80.00485, width: 150, height: 70, description: "Open sports ground." },
  { id: "ccd",           name: "Cafe Coffee Day",                          shortName: "CCD",        category: "dining",   lat: 13.00908, lng: 80.00510, width: 100, height: 36, description: "Cafe Coffee Day — student hangout." },
  { id: "pg-canteen",    name: "REC PG Canteen",                           shortName: "PG Canteen", category: "dining",   lat: 13.00890, lng: 80.00528, width: 120, height: 40, description: "Postgraduate canteen on the east side." },
  { id: "indoor-stadium",name: "Indoor Stadium",                           shortName: "Stadium",    category: "sports",   lat: 13.00868, lng: 80.00505, width: 120, height: 44, description: "Indoor sports stadium." },
  { id: "auditorium",    name: "Auditorium",                               shortName: "Audi",       category: "landmark", lat: 13.00855, lng: 80.00528, width: 110, height: 40, description: "Main auditorium." },
  { id: "xerox-shop",    name: "Xerox Shop",                               shortName: "Xerox",      category: "admin",    lat: 13.00880, lng: 80.00475, width: 100, height: 36, description: "Xerox / printing shop." },

  // West / South-west (next to the lake)
  { id: "architecture",  name: "Rajalakshmi School of Architecture",       shortName: "Arch",       category: "academic", lat: 13.00870, lng: 80.00318, width: 140, height: 50, description: "School of Architecture, on the lake's edge." },
  { id: "automobile",    name: "REC Automobile Block",                     shortName: "Auto",       category: "academic", lat: 13.00845, lng: 80.00345, width: 130, height: 44, description: "Automobile Engineering block." },
  { id: "soil-lab",      name: "Soil Mechanics Lab",                       shortName: "Soil Lab",   category: "academic", lat: 13.00855, lng: 80.00378, width: 110, height: 36, description: "Civil Engineering soil mechanics lab." },
  { id: "mech",          name: "Mechanical Block",                         shortName: "Mech",       category: "academic", lat: 13.00838, lng: 80.00388, width: 120, height: 50, description: "Mechanical Engineering block." },

  // South — hostels
  { id: "boys-hostel",   name: "REC Boys Hostel - 2",                      shortName: "Boys H",     category: "dorm",     lat: 13.00800, lng: 80.00388, width: 140, height: 46, description: "Boys hostel block." },
  { id: "girls-hostel",  name: "Ladies Hostel",                            shortName: "Girls H",    category: "dorm",     lat: 13.00808, lng: 80.00450, width: 140, height: 46, description: "Ladies / Girls hostel." },
];

export const BUILDINGS: Building[] = RAW_BUILDINGS.map(b => {
  const { x, y } = project(b.lat, b.lng);
  return { ...b, x: x - b.width / 2, y: y - b.height / 2 };
});

export const NODES: Record<string, { x: number; y: number; lat: number; lng: number; label: string; isBuilding: boolean }> = {};
BUILDINGS.forEach(b => {
  const { x, y } = project(b.lat, b.lng);
  NODES[b.id] = { x, y, lat: b.lat, lng: b.lng, label: b.name, isBuilding: true };
});

// Simplified internal road network — a north-south spine from the Main Gate, plus
// an east cross-road serving the sports & food cluster, and a south spur for hostels.
const RAW_WAYPOINTS: { id: string; lat: number; lng: number }[] = [
  // North spine (gate -> central)
  { id: "n1", lat: 13.00975, lng: 80.00310 }, // just inside main gate
  { id: "n2", lat: 13.00945, lng: 80.00370 },
  { id: "n3", lat: 13.00915, lng: 80.00400 }, // central junction near main building
  { id: "n4", lat: 13.00885, lng: 80.00410 }, // central plaza
  { id: "n5", lat: 13.00855, lng: 80.00415 },
  { id: "n6", lat: 13.00825, lng: 80.00420 }, // south junction
  // South to hostels
  { id: "s1", lat: 13.00805, lng: 80.00410 },
  { id: "s2", lat: 13.00805, lng: 80.00450 },
  // East cross-road
  { id: "e1", lat: 13.00890, lng: 80.00450 },
  { id: "e2", lat: 13.00890, lng: 80.00490 },
  { id: "e3", lat: 13.00890, lng: 80.00525 },
  { id: "e4", lat: 13.00865, lng: 80.00520 },
  // West / lake-side road
  { id: "w1", lat: 13.00910, lng: 80.00345 },
  { id: "w2", lat: 13.00875, lng: 80.00345 },
  { id: "w3", lat: 13.00850, lng: 80.00360 },
  { id: "w4", lat: 13.00838, lng: 80.00400 },
];

const EDGE_PAIRS: [string, string][] = [
  // North spine
  ["n1", "n2"], ["n2", "n3"], ["n3", "n4"], ["n4", "n5"], ["n5", "n6"],
  // South spur
  ["n6", "s1"], ["s1", "s2"],
  // East cross
  ["n4", "e1"], ["e1", "e2"], ["e2", "e3"], ["e3", "e4"],
  // West loop
  ["n2", "w1"], ["w1", "w2"], ["w2", "w3"], ["w3", "w4"], ["w4", "n6"],
  // West connector to spine
  ["n3", "w1"],

  // Building connectors
  ["main-gate",     "n1"],
  ["dominos",       "n2"],
  ["workshop",      "n2"],
  ["ece",           "n3"],
  ["main-block",    "n3"],
  ["rec-park",      "n3"],
  ["main-rec",      "n4"],
  ["icici-bank",    "n3"],
  ["rec-cafe",      "n4"],
  ["hut-cafe",      "n5"],
  ["basketball",    "e1"],
  ["ground",        "e2"],
  ["ccd",           "e3"],
  ["pg-canteen",    "e3"],
  ["indoor-stadium","e2"],
  ["auditorium",    "e4"],
  ["xerox-shop",    "e1"],
  ["architecture",  "w1"],
  ["automobile",    "w2"],
  ["soil-lab",      "w3"],
  ["mech",          "w4"],
  ["boys-hostel",   "s1"],
  ["girls-hostel",  "s2"],
];

export const WAYPOINTS: Waypoint[] = RAW_WAYPOINTS.map(w => ({ ...w, ...project(w.lat, w.lng) }));
WAYPOINTS.forEach(w => {
  NODES[w.id] = { x: w.x, y: w.y, lat: w.lat, lng: w.lng, label: w.id, isBuilding: false };
});

export type Edge = { to: string; weight: number };
export const GRAPH: Record<string, Edge[]> = {};

function dist(a: string, b: string) {
  const A = NODES[a], B = NODES[b];
  return Math.hypot(A.x - B.x, A.y - B.y);
}

EDGE_PAIRS.forEach(([a, b]) => {
  if (!NODES[a] || !NODES[b]) {
    console.warn("Edge references unknown node:", a, b);
    return;
  }
  const w = dist(a, b);
  (GRAPH[a] ||= []).push({ to: b, weight: w });
  (GRAPH[b] ||= []).push({ to: a, weight: w });
});

// ---------- Dijkstra ----------
export function findShortestPath(start: string, end: string): { path: string[]; distance: number } | null {
  if (!NODES[start] || !NODES[end]) return null;
  const dists: Record<string, number> = {};
  const prev: Record<string, string | null> = {};
  const visited = new Set<string>();
  Object.keys(NODES).forEach(n => { dists[n] = Infinity; prev[n] = null; });
  dists[start] = 0;
  const queue = new Set(Object.keys(NODES));

  while (queue.size) {
    let u: string | null = null;
    let best = Infinity;
    queue.forEach(n => { if (dists[n] < best) { best = dists[n]; u = n; } });
    if (u === null || best === Infinity) break;
    if (u === end) break;
    queue.delete(u);
    visited.add(u);
    for (const edge of GRAPH[u] || []) {
      if (visited.has(edge.to)) continue;
      const alt = dists[u] + edge.weight;
      if (alt < dists[edge.to]) { dists[edge.to] = alt; prev[edge.to] = u; }
    }
  }

  if (dists[end] === Infinity) return null;
  const path: string[] = [];
  let cur: string | null = end;
  while (cur) { path.unshift(cur); cur = prev[cur]; }
  return { path, distance: dists[end] };
}

// ---------- Step-by-step directions ----------
export type Step = {
  index: number;
  instruction: string;
  distanceM: number;
  direction: "Start" | "Continue" | "Turn left" | "Turn right" | "Slight left" | "Slight right" | "Sharp left" | "Sharp right" | "U-turn" | "Arrive";
  toLabel: string;
};

const PIXELS_PER_METER = MAP_H / 360;

function bearing(from: { x: number; y: number }, to: { x: number; y: number }) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  let deg = (Math.atan2(dx, -dy) * 180) / Math.PI;
  if (deg < 0) deg += 360;
  return deg;
}

function compass(deg: number) {
  const dirs = ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"];
  return dirs[Math.round(deg / 45) % 8];
}

function turnFor(prevB: number, nextB: number): Step["direction"] {
  let d = nextB - prevB;
  while (d > 180) d -= 360;
  while (d < -180) d += 360;
  const a = Math.abs(d);
  if (a < 20) return "Continue";
  if (a < 50) return d > 0 ? "Slight right" : "Slight left";
  if (a < 135) return d > 0 ? "Turn right" : "Turn left";
  if (a < 170) return d > 0 ? "Sharp right" : "Sharp left";
  return "U-turn";
}

export function buildDirections(path: string[]): Step[] {
  if (path.length < 2) return [];
  const steps: Step[] = [];
  let prevBearing: number | null = null;

  for (let i = 0; i < path.length - 1; i++) {
    const from = NODES[path[i]];
    const to = NODES[path[i + 1]];
    const segMeters = Math.max(1, Math.round(Math.hypot(to.x - from.x, to.y - from.y) / PIXELS_PER_METER));
    const b = bearing(from, to);
    const dir: Step["direction"] = i === 0 ? "Start" : turnFor(prevBearing!, b);

    const nextNode = NODES[path[i + 1]];
    const targetLabel = nextNode.isBuilding ? nextNode.label : `the ${compass(b)} walkway`;

    let instruction: string;
    if (dir === "Start") instruction = `Head ${compass(b)} from ${NODES[path[i]].label} toward ${targetLabel}`;
    else if (dir === "Continue") instruction = `Continue ${compass(b)} toward ${targetLabel}`;
    else instruction = `${dir} toward ${targetLabel}`;

    steps.push({
      index: steps.length + 1,
      instruction: `${instruction} (${segMeters} m)`,
      distanceM: segMeters,
      direction: dir,
      toLabel: nextNode.label,
    });
    prevBearing = b;
  }

  const last = NODES[path[path.length - 1]];
  steps.push({
    index: steps.length + 1,
    instruction: `Arrive at ${last.label}`,
    distanceM: 0,
    direction: "Arrive",
    toLabel: last.label,
  });
  return steps;
}

export const CATEGORY_COLORS: Record<Building["category"], string> = {
  academic: "hsl(165 45% 30%)",
  library:  "hsl(220 50% 38%)",
  dorm:     "hsl(280 35% 42%)",
  dining:   "hsl(28 75% 48%)",
  sports:   "hsl(0 55% 45%)",
  admin:    "hsl(195 55% 32%)",
  landmark: "hsl(45 75% 38%)",
};
