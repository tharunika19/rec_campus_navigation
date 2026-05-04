import { useEffect, useMemo, useRef } from "react";
import { MapContainer, Polyline, Polygon, CircleMarker, Marker, Tooltip, Rectangle, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { BUILDINGS, NODES, GRAPH, CATEGORY_COLORS } from "@/lib/campus";

interface Props {
  fromId: string | null;
  toId: string | null;
  path: string[];
  onSelectBuilding: (id: string) => void;
}

// Bounds matching campus.ts BOUNDS — keeps the view clamped to REC campus
const SOUTH_WEST: [number, number] = [13.0072, 80.0018];
const NORTH_EAST: [number, number] = [13.0104, 80.0058];
const CENTER: [number, number] = [13.0088, 80.0038];

const FitBounds = () => {
  const map = useMap();
  useEffect(() => {
    const bounds = L.latLngBounds(SOUTH_WEST, NORTH_EAST);
    map.fitBounds(bounds, { padding: [10, 10] });
    map.setMaxBounds(bounds.pad(0.15));
    map.setMinZoom(16);
  }, [map]);
  return null;
};

// 3D-style emoji buildings — each chosen to be instantly relatable to the location's name
const EMOJI: Record<string, string> = {
  "main-gate": "🚪",
  "dominos": "🍕",
  "workshop": "🛠️",
  "ece": "📡",
  "main-block": "🏛️",
  "main-rec": "🏫",
  "icici-bank": "🏦",
  "rec-park": "🌳",
  "rec-cafe": "☕",
  "hut-cafe": "🛖",
  "basketball": "🏀",
  "ground": "⚽",
  "ccd": "🍩",
  "pg-canteen": "🍽️",
  "indoor-stadium": "🏟️",
  "auditorium": "🎭",
  "xerox-shop": "🖨️",
  "architecture": "📐",
  "automobile": "🚗",
  "soil-lab": "🧪",
  "mech": "⚙️",
  "boys-hostel": "🛏️",
  "girls-hostel": "🛌",
};

function makeIcon(buildingId: string, color: string, highlighted: boolean) {
  const emoji = EMOJI[buildingId] || "🏢";
  const w = highlighted ? 64 : 54;
  const h = highlighted ? 76 : 64;
  const ring = highlighted ? "0 0 0 3px hsl(45 95% 55%)" : "0 0 0 2px rgba(255,255,255,0.9)";
  // Isometric 3D-looking building base + emoji "icon" on top
  const html = `
    <div style="position:relative;width:${w}px;height:${h}px;display:flex;align-items:flex-end;justify-content:center;filter:drop-shadow(0 6px 8px rgba(0,0,0,0.35));">
      <div style="
        position:absolute;bottom:0;left:50%;transform:translateX(-50%) perspective(60px) rotateX(38deg);
        width:${w - 10}px;height:${Math.round(h * 0.55)}px;
        background:linear-gradient(180deg, ${color} 0%, ${color} 55%, rgba(0,0,0,0.35) 100%);
        border-radius:8px 8px 6px 6px;
        box-shadow:${ring}, inset 0 -6px 0 rgba(0,0,0,0.25), inset 0 2px 0 rgba(255,255,255,0.25);
      "></div>
      <div style="
        position:relative;z-index:2;
        font-size:${highlighted ? 30 : 24}px;line-height:1;
        margin-bottom:${Math.round(h * 0.18)}px;
        text-shadow:0 2px 3px rgba(0,0,0,0.45);
      ">${emoji}</div>
    </div>`;
  return L.divIcon({
    html,
    className: "campus-icon-marker",
    iconSize: [w, h],
    iconAnchor: [w / 2, h - 4],
  });
}

export const CampusMap = ({ fromId, toId, path, onSelectBuilding }: Props) => {
  const mapRef = useRef<L.Map | null>(null);

  // Build all unique walkway edges from the graph
  const edges = useMemo(() => {
    const drawn = new Set<string>();
    const out: [number, number][][] = [];
    Object.entries(GRAPH).forEach(([a, list]) => {
      list.forEach(({ to: b }) => {
        const key = [a, b].sort().join("|");
        if (drawn.has(key)) return;
        drawn.add(key);
        const A = NODES[a], B = NODES[b];
        if (!A || !B) return;
        out.push([[A.lat, A.lng], [B.lat, B.lng]]);
      });
    });
    return out;
  }, []);

  const routeLatLngs = useMemo<[number, number][]>(
    () => path.map(id => NODES[id]).filter(Boolean).map(n => [n.lat, n.lng]),
    [path]
  );

  // Deterministic tree scatter — avoids building footprints and walkway edges
  const trees = useMemo<[number, number][]>(() => {
    const out: [number, number][] = [];
    const buildingPad = { lat: 0.00018, lng: 0.00026 };
    const minLat = SOUTH_WEST[0], maxLat = NORTH_EAST[0];
    const minLng = SOUTH_WEST[1], maxLng = NORTH_EAST[1];
    // Lake polygon (south-west) — keep trees out
    const inLake = (lat: number, lng: number) =>
      lat < 13.00810 && lat > 13.00735 && lng > 80.00185 && lng < 80.00315;
    const nearBuilding = (lat: number, lng: number) =>
      BUILDINGS.some(b => Math.abs(b.lat - lat) < buildingPad.lat && Math.abs(b.lng - lng) < buildingPad.lng);
    const nearEdge = (lat: number, lng: number) => {
      // distance from point to each walkway segment
      for (const [[la1, ln1], [la2, ln2]] of edges) {
        const dx = ln2 - ln1, dy = la2 - la1;
        const t = Math.max(0, Math.min(1, ((lng - ln1) * dx + (lat - la1) * dy) / (dx * dx + dy * dy || 1)));
        const px = ln1 + t * dx, py = la1 + t * dy;
        if (Math.hypot(lng - px, lat - py) < 0.00012) return true;
      }
      return false;
    };
    // Seeded pseudo-random
    let s = 1337;
    const rand = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    const cols = 28, rows = 20;
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const lat = minLat + ((j + 0.5) / rows) * (maxLat - minLat) + (rand() - 0.5) * 0.00012;
        const lng = minLng + ((i + 0.5) / cols) * (maxLng - minLng) + (rand() - 0.5) * 0.00018;
        if (inLake(lat, lng)) continue;
        if (nearBuilding(lat, lng)) continue;
        if (nearEdge(lat, lng)) continue;
        out.push([lat, lng]);
      }
    }
    return out;
  }, [edges]);

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border bg-card shadow-elevated">
      <div className="relative aspect-[10/7] w-full">
        <MapContainer
          center={CENTER}
          zoom={17}
          scrollWheelZoom
          ref={(m) => { if (m) mapRef.current = m; }}
          style={{ height: "100%", width: "100%", background: "transparent" }}
        >
          <FitBounds />

          {/* Grass base layer — fills the whole campus with greenery */}
          <Rectangle
            bounds={[SOUTH_WEST, NORTH_EAST]}
            pathOptions={{ color: "transparent", fillColor: "hsl(95 45% 70%)", fillOpacity: 1, weight: 0 }}
          />
          {/* Lake on the south-west — distinctive REC feature */}
          <Polygon
            positions={[
              [13.00770, 80.00185],[13.00795, 80.00210],[13.00810, 80.00260],[13.00800, 80.00300],
              [13.00780, 80.00315],[13.00755, 80.00305],[13.00735, 80.00270],[13.00735, 80.00220],
            ]}
            pathOptions={{ color: "hsl(200 60% 45%)", fillColor: "hsl(200 70% 60%)", fillOpacity: 0.85, weight: 1 }}
          />
          {/* Scattered trees — deterministic placement, avoiding buildings & paths */}
          {trees.map((t, i) => (
            <CircleMarker
              key={`tree-${i}`}
              center={t}
              radius={3.5}
              pathOptions={{ color: "hsl(120 45% 25%)", fillColor: "hsl(120 50% 35%)", fillOpacity: 0.9, weight: 1 }}
            />
          ))}
          {/* Building footprints — colored rectangles beneath each 3D marker */}
          {BUILDINGS.map(b => {
            const dLat = 0.00012;
            const dLng = 0.00018;
            const fill = CATEGORY_COLORS[b.category];
            return (
              <Rectangle
                key={`fp-${b.id}`}
                bounds={[[b.lat - dLat, b.lng - dLng], [b.lat + dLat, b.lng + dLng]]}
                pathOptions={{ color: "rgba(0,0,0,0.35)", fillColor: fill, fillOpacity: 0.55, weight: 1 }}
              />
            );
          })}

          {/* Campus boundary outline */}
          <Rectangle
            bounds={[SOUTH_WEST, NORTH_EAST]}
            pathOptions={{ color: "hsl(45 90% 55%)", weight: 2, fill: false, dashArray: "6 6" }}
          />

          {/* Walkway network */}
          {edges.map((e, i) => (
            <Polyline
              key={i}
              positions={e}
              pathOptions={{ color: "hsl(165 25% 55%)", weight: 3, opacity: 0.85 }}
            />
          ))}

          {/* Active route */}
          {routeLatLngs.length > 1 && (
            <>
              <Polyline
                positions={routeLatLngs}
                pathOptions={{ color: "hsl(45 95% 55%)", weight: 9, opacity: 0.35 }}
              />
              <Polyline
                positions={routeLatLngs}
                pathOptions={{ color: "hsl(45 95% 55%)", weight: 4, opacity: 1 }}
              />
            </>
          )}

          {/* Buildings as iconic markers */}
          {BUILDINGS.map(b => {
            const isFrom = b.id === fromId;
            const isTo = b.id === toId;
            const fill = CATEGORY_COLORS[b.category];
            return (
              <Marker
                key={b.id}
                position={[b.lat, b.lng]}
                icon={makeIcon(b.id, fill, isFrom || isTo)}
                eventHandlers={{ click: () => onSelectBuilding(b.id) }}
              >
                <Tooltip
                  direction="top"
                  offset={[0, -16]}
                  opacity={1}
                  permanent={isFrom || isTo}
                  className="!bg-background/95 !text-foreground !border !border-border !shadow-md !rounded-md !px-2 !py-1"
                >
                  <span className="text-xs font-semibold">
                    {isFrom ? "A · " : isTo ? "B · " : ""}{b.shortName}
                  </span>
                </Tooltip>
              </Marker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
};
