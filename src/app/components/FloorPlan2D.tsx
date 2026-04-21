import { useState, useEffect, useMemo, useRef } from "react";

export interface Room {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  type?: "room" | "hallway" | "stairs" | "elevator" | "restroom" | "cafe";
  accessible?: boolean;
  congestion?: "low" | "moderate" | "high";
  doorSide?: "top" | "bottom" | "left" | "right";
  floor?: number;
}

// Destinations that live on floors other than the visible one (floor 2).
// They are searchable/selectable but aren't drawn on the floor-2 map —
// navigation to them triggers the cross-floor flow. Each points to a
// floor-2 room whose position we reuse as a visual proxy once we've
// "transitioned" to the destination floor.
export interface CrossFloorRoom extends Room {
  floorMapEquivalent: string;
}
export const crossFloorRooms: CrossFloorRoom[] = [
  { id: "room-301", label: "Room 301", x: 0, y: 0, w: 0, h: 0, accessible: true, congestion: "low", floor: 3, floorMapEquivalent: "study-2" },
  { id: "rooftop", label: "Rooftop Lounge", x: 0, y: 0, w: 0, h: 0, accessible: true, congestion: "moderate", floor: 3, floorMapEquivalent: "reading" },
  { id: "reception", label: "Reception", x: 0, y: 0, w: 0, h: 0, accessible: true, congestion: "moderate", floor: 1, floorMapEquivalent: "lobby" },
];

export interface RoutePoint {
  x: number;
  y: number;
}

interface Props {
  showRoute?: boolean;
  routeProgress?: number;
  highlightRoom?: string;
  onRoomClick?: (roomId: string) => void;
  userPosition?: { x: number; y: number };
  destinationRoom?: string;
  showAccessibility?: boolean;
  congestionOverlay?: boolean;
  friendMarkers?: { id: string; name: string; avatar: string; x: number; y: number }[];
  decisionPoint?: { x: number; y: number; label: string } | null;
  alternateRoute?: RoutePoint[];
  alternateRouteLabel?: string;
  /** When true, map centers on user, rotates so heading is UP, zoomed in */
  navigationMode?: boolean;
  /** Which floor the map currently represents. Changes room labels. */
  floor?: number;
  /** Where the user's journey starts — used for route building. */
  userStartPos?: { x: number; y: number };
}

// Per-floor room-label overrides. The floor-2 geometry is reused on other
// floors (we haven't drawn distinct layouts), so we rename rooms to reflect
// what the user would actually see on that floor.
const floorLabelOverrides: Record<number, Record<string, string>> = {
  3: {
    lobby: "3F Landing",
    "study-1": "Study Lounge",
    "study-2": "Room 301",
    "room-207": "Room 307",
    reading: "Rooftop Lounge",
    lab: "Media Room",
    cafe: "Quiet Café",
    restroom: "Restroom",
  },
};

// ─── Room data ───────────────────────────────────────────────
export const rooms: Room[] = [
  { id: "lobby", label: "Lobby", x: 20, y: 20, w: 120, h: 75, type: "hallway", accessible: true, congestion: "moderate", doorSide: "right" },
  { id: "hall-main", label: "Main Hall", x: 140, y: 20, w: 50, h: 230, type: "hallway", accessible: true, congestion: "low" },
  { id: "study-1", label: "Study Room A", x: 20, y: 95, w: 120, h: 80, accessible: true, congestion: "low", doorSide: "right" },
  { id: "study-2", label: "Study Room B", x: 190, y: 20, w: 110, h: 85, accessible: true, congestion: "low", doorSide: "left" },
  { id: "room-207", label: "Room 207", x: 190, y: 105, w: 110, h: 95, accessible: false, congestion: "moderate", doorSide: "left" },
  { id: "reading", label: "Reading Area", x: 20, y: 175, w: 120, h: 75, type: "room", accessible: true, congestion: "low", doorSide: "right" },
  { id: "hall-east", label: "East Hall", x: 300, y: 20, w: 40, h: 230, type: "hallway", accessible: true, congestion: "low" },
  { id: "restroom", label: "Restroom", x: 340, y: 20, w: 80, h: 55, type: "restroom", accessible: true, congestion: "low", doorSide: "left" },
  { id: "cafe", label: "Café", x: 340, y: 75, w: 80, h: 60, type: "cafe", accessible: true, congestion: "high", doorSide: "left" },
  { id: "stairs", label: "Stairs", x: 340, y: 135, w: 80, h: 48, type: "stairs", accessible: false, congestion: "low", doorSide: "left" },
  { id: "elevator", label: "Elevator", x: 340, y: 183, w: 80, h: 47, type: "elevator", accessible: true, congestion: "low", doorSide: "left" },
  { id: "hall-south", label: "South Hall", x: 190, y: 200, w: 150, h: 30, type: "hallway", accessible: true, congestion: "low" },
  { id: "lab", label: "Computer Lab", x: 190, y: 230, w: 110, h: 70, accessible: true, congestion: "moderate", doorSide: "top" },
];

// ─── Waypoint graph ──────────────────────────────────────────
interface WaypointNode { id: string; x: number; y: number }

const waypoints: WaypointNode[] = [
  { id: "lobby-c", x: 80, y: 57 },
  { id: "hall-main-top", x: 165, y: 40 },
  { id: "hall-main-mid", x: 165, y: 130 },
  { id: "hall-main-bot", x: 165, y: 220 },
  { id: "study-1-c", x: 80, y: 135 },
  { id: "study-2-c", x: 245, y: 62 },
  { id: "study2-east-door", x: 300, y: 62 },
  { id: "room-207-c", x: 245, y: 152 },
  { id: "reading-c", x: 80, y: 212 },
  { id: "hall-east-top", x: 320, y: 40 },
  { id: "hall-east-mid", x: 320, y: 130 },
  { id: "hall-east-bot", x: 320, y: 220 },
  { id: "restroom-c", x: 380, y: 47 },
  { id: "cafe-c", x: 380, y: 105 },
  { id: "stairs-c", x: 380, y: 159 },
  { id: "elevator-c", x: 380, y: 206 },
  { id: "hall-south-c", x: 265, y: 215 },
  { id: "lab-c", x: 245, y: 265 },
  { id: "lobby-door", x: 140, y: 57 },
  { id: "study1-door", x: 140, y: 135 },
  { id: "study2-door", x: 190, y: 62 },
  { id: "room207-door", x: 190, y: 152 },
  { id: "restroom-door", x: 340, y: 47 },
  { id: "cafe-door", x: 340, y: 105 },
  { id: "stairs-door", x: 340, y: 159 },
  { id: "elevator-door", x: 340, y: 206 },
  { id: "hall-south-left", x: 190, y: 215 },
  { id: "hall-south-right", x: 340, y: 215 },
  { id: "reading-door", x: 140, y: 212 },
  { id: "lab-door", x: 245, y: 230 },
];

const edges: [string, string][] = [
  ["lobby-c", "lobby-door"], ["lobby-door", "hall-main-top"],
  ["hall-main-top", "hall-main-mid"], ["hall-main-mid", "hall-main-bot"],
  ["study1-door", "study-1-c"], ["hall-main-mid", "study1-door"],
  ["lobby-door", "study1-door"], ["hall-main-top", "study2-door"],
  ["study2-door", "study-2-c"], ["study2-east-door", "study-2-c"],
  ["study2-east-door", "hall-east-top"], ["hall-main-mid", "room207-door"],
  ["room207-door", "room-207-c"],
  ["study2-door", "hall-east-top"], ["room207-door", "hall-east-mid"],
  ["hall-east-top", "hall-east-mid"], ["hall-east-mid", "hall-east-bot"],
  ["hall-east-top", "restroom-door"], ["restroom-door", "restroom-c"],
  ["hall-east-mid", "cafe-door"], ["cafe-door", "cafe-c"],
  ["restroom-door", "cafe-door"],
  ["cafe-door", "stairs-door"], ["stairs-door", "stairs-c"],
  ["stairs-door", "elevator-door"], ["elevator-door", "elevator-c"],
  ["hall-main-bot", "hall-south-left"], ["hall-south-left", "hall-south-c"],
  ["hall-south-c", "hall-south-right"], ["elevator-door", "hall-south-right"],
  ["hall-east-bot", "hall-south-right"],
  ["hall-main-bot", "reading-door"], ["reading-door", "reading-c"],
  ["study1-door", "reading-door"], ["hall-south-c", "lab-door"],
  ["lab-door", "lab-c"],
];

const roomToWaypoint: Record<string, string> = {
  lobby: "lobby-c", "hall-main": "hall-main-mid", "study-1": "study-1-c",
  "study-2": "study-2-c", "room-207": "room-207-c", reading: "reading-c",
  "hall-east": "hall-east-mid", restroom: "restroom-c", cafe: "cafe-c", stairs: "stairs-c",
  elevator: "elevator-c", "hall-south": "hall-south-c", lab: "lab-c",
};

// ─── Pathfinding ─────────────────────────────────────────────
function findPath(startWp: string, endWp: string): RoutePoint[] {
  if (startWp === endWp) return [];
  const wpMap = new Map(waypoints.map(w => [w.id, w]));
  const adj = new Map<string, { id: string; cost: number }[]>();
  for (const wp of waypoints) adj.set(wp.id, []);
  for (const [a, b] of edges) {
    const wa = wpMap.get(a)!, wb = wpMap.get(b)!;
    const d = Math.hypot(wa.x - wb.x, wa.y - wb.y);
    adj.get(a)!.push({ id: b, cost: d });
    adj.get(b)!.push({ id: a, cost: d });
  }
  const dist = new Map<string, number>();
  const prev = new Map<string, string | null>();
  const visited = new Set<string>();
  for (const wp of waypoints) { dist.set(wp.id, Infinity); prev.set(wp.id, null); }
  dist.set(startWp, 0);
  while (true) {
    let u: string | null = null, best = Infinity;
    for (const [id, d] of dist) { if (!visited.has(id) && d < best) { best = d; u = id; } }
    if (u === null || u === endWp) break;
    visited.add(u);
    for (const n of adj.get(u)!) {
      const alt = best + n.cost;
      if (alt < dist.get(n.id)!) { dist.set(n.id, alt); prev.set(n.id, u); }
    }
  }
  const path: string[] = [];
  let cur: string | null = endWp;
  while (cur) { path.unshift(cur); cur = prev.get(cur) ?? null; }
  if (path[0] !== startWp) return [];
  return path.map(id => { const wp = wpMap.get(id)!; return { x: wp.x, y: wp.y }; });
}

function findNearestWaypoint(pos: { x: number; y: number }): string {
  let best = "", bestDist = Infinity;
  for (const wp of waypoints) {
    const d = Math.hypot(wp.x - pos.x, wp.y - pos.y);
    if (d < bestDist) { bestDist = d; best = wp.id; }
  }
  return best;
}

export function buildRoute(userPos: { x: number; y: number }, destRoomId: string): RoutePoint[] {
  const nearestWp = findNearestWaypoint(userPos);
  const endWp = roomToWaypoint[destRoomId];
  if (!endWp) return [];
  const startRoom = Object.entries(roomToWaypoint).find(([, wp]) => wp === nearestWp);
  let route: RoutePoint[];
  if (startRoom) {
    route = findPath(roomToWaypoint[startRoom[0]], endWp);
  } else {
    route = findPath(nearestWp, endWp);
  }
  if (route.length > 0 && (route[0].x !== userPos.x || route[0].y !== userPos.y)) {
    route = [userPos, ...route];
  }
  return route;
}

export function estimateDistance(route: RoutePoint[]): number {
  let total = 0;
  for (let i = 1; i < route.length; i++) {
    total += Math.hypot(route[i].x - route[i - 1].x, route[i].y - route[i - 1].y);
  }
  return Math.round(total * 0.5);
}

// ─── Helpers ─────────────────────────────────────────────────
function getRoomIcon(type?: string): string {
  switch (type) {
    case "restroom": return "🚻";
    case "cafe": return "☕";
    case "stairs": return "⬆";
    case "elevator": return "🛗";
    default: return "";
  }
}

function getCongestionColor(level?: string): string {
  switch (level) {
    case "high": return "rgba(249,115,22,0.15)";
    case "moderate": return "rgba(234,179,8,0.08)";
    default: return "transparent";
  }
}

function interpolatePath(points: RoutePoint[], fraction: number): RoutePoint {
  if (points.length < 2 || fraction <= 0) return points[0];
  if (fraction >= 1) return points[points.length - 1];
  let totalLen = 0;
  const segLens: number[] = [];
  for (let i = 1; i < points.length; i++) {
    segLens.push(Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y));
    totalLen += segLens[segLens.length - 1];
  }
  const targetDist = fraction * totalLen;
  let acc = 0;
  for (let i = 0; i < segLens.length; i++) {
    if (acc + segLens[i] >= targetDist) {
      const f = (targetDist - acc) / segLens[i];
      return {
        x: points[i].x + (points[i + 1].x - points[i].x) * f,
        y: points[i].y + (points[i + 1].y - points[i].y) * f,
      };
    }
    acc += segLens[i];
  }
  return points[points.length - 1];
}

function getHeading(a: RoutePoint, b: RoutePoint): number {
  return Math.atan2(b.y - a.y, b.x - a.x);
}

// ─── Component ───────────────────────────────────────────────
export function FloorPlan2D({
  showRoute = false,
  routeProgress = 1,
  highlightRoom,
  onRoomClick,
  userPosition = { x: 100, y: 70 },
  destinationRoom,
  showAccessibility = true,
  congestionOverlay = true,
  friendMarkers = [],
  decisionPoint = null,
  navigationMode = false,
  floor = 2,
  userStartPos = { x: 100, y: 70 },
}: Props) {
  const [hoveredRoom, setHoveredRoom] = useState<string | null>(null);
  const [pulsePhase, setPulsePhase] = useState(0);
  const svgRef = useRef<SVGSVGElement>(null);

  const labelOverrides = floorLabelOverrides[floor] ?? {};
  const labelFor = (roomId: string, fallback: string) => labelOverrides[roomId] ?? fallback;

  const computedRoute = useMemo(() => {
    if (!destinationRoom) return [];
    return buildRoute(userStartPos, destinationRoom);
  }, [destinationRoom, userStartPos.x, userStartPos.y]);

  // Compute heading from route
  const headingRad = useMemo(() => {
    if (computedRoute.length < 2) return -Math.PI / 2;
    const userPt = interpolatePath(computedRoute, routeProgress);
    const aheadPt = interpolatePath(computedRoute, Math.min(1, routeProgress + 0.04));
    if (Math.hypot(aheadPt.x - userPt.x, aheadPt.y - userPt.y) < 0.5) return -Math.PI / 2;
    return getHeading(userPt, aheadPt);
  }, [computedRoute, routeProgress]);

  const headingDeg = (headingRad * 180) / Math.PI;

  // In navigation mode, rotate the entire world so "forward" is UP
  // Arrow points right at 0°. We want it to appear pointing up (-90°).
  // World rotates by R around user. Arrow apparent = headingDeg + R = -90
  // So R = -90 - headingDeg
  const worldRotation = navigationMode ? -(90 + headingDeg) : 0;

  // Smoothed values for camera tracking
  const smoothedRef = useRef({ x: userPosition.x, y: userPosition.y, rot: worldRotation });
  
  useEffect(() => {
    const lerp = 0.15;
    let raf: number;
    const smooth = () => {
      const s = smoothedRef.current;
      s.x += (userPosition.x - s.x) * lerp;
      s.y += (userPosition.y - s.y) * lerp;
      
      // Smooth rotation with angle wrapping
      let dr = worldRotation - s.rot;
      while (dr > 180) dr -= 360;
      while (dr < -180) dr += 360;
      s.rot += dr * lerp;
      
      if (svgRef.current) {
        if (navigationMode) {
          const vw = 220, vh = 280;
          svgRef.current.setAttribute("viewBox",
            `${s.x - vw / 2} ${s.y - vh * 0.6} ${vw} ${vh}`);
          const worldG = svgRef.current.querySelector("#world-group") as SVGGElement;
          if (worldG) {
            worldG.setAttribute("transform", `rotate(${s.rot}, ${s.x}, ${s.y})`);
          }
        } else {
          svgRef.current.setAttribute("viewBox", "-30 0 500 400");
          const worldG = svgRef.current.querySelector("#world-group") as SVGGElement;
          if (worldG) {
            worldG.removeAttribute("transform");
          }
        }
      }
      raf = requestAnimationFrame(smooth);
    };
    raf = requestAnimationFrame(smooth);
    return () => cancelAnimationFrame(raf);
  }, [userPosition.x, userPosition.y, worldRotation, navigationMode]);

  // Nav mode viewBox initial
  const navViewW = 220;
  const navViewH = 280;
  const initialViewBox = navigationMode
    ? `${userPosition.x - navViewW / 2} ${userPosition.y - navViewH * 0.6} ${navViewW} ${navViewH}`
    : "-30 0 500 400";

  useEffect(() => {
    let raf: number;
    const animate = () => {
      setPulsePhase(p => (p + 0.03) % (Math.PI * 2));
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, []);

  // ─── SVG defs ───────────────────────────────────────────────
  function renderDefs() {
    return (
      <defs>
        <filter id="roomShadow" x="-5%" y="-5%" width="115%" height="120%">
          <feDropShadow dx="0" dy="1.5" stdDeviation="2.5" floodColor="#1e293b" floodOpacity="0.07" />
        </filter>
        <filter id="roomShadowHover" x="-5%" y="-5%" width="115%" height="120%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="4" floodColor="#1e293b" floodOpacity="0.12" />
        </filter>
        <filter id="destGlow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="2" stdDeviation="5" floodColor="#14b8a6" floodOpacity="0.35" />
        </filter>
        <filter id="userGlow" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur" />
          <feFlood floodColor="#14b8a6" floodOpacity="0.4" result="c" />
          <feComposite in="c" in2="blur" operator="in" result="glow" />
          <feMerge><feMergeNode in="glow" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="routeGlow" x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="5" result="blur" />
          <feFlood floodColor="#14b8a6" floodOpacity="0.2" result="c" />
          <feComposite in="c" in2="blur" operator="in" result="glow" />
          <feMerge><feMergeNode in="glow" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>

        <pattern id="floorTile" width="24" height="24" patternUnits="userSpaceOnUse">
          <rect width="24" height="24" fill="#edf0f4" />
          <rect x="0" y="0" width="24" height="24" fill="none" stroke="#e2e6ec" strokeWidth="0.3" />
        </pattern>

        {/* Room gradients */}
        <linearGradient id="roomGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" /><stop offset="100%" stopColor="#f4f6f9" />
        </linearGradient>
        <linearGradient id="restroomGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#eaf4fc" /><stop offset="100%" stopColor="#d6ebf7" />
        </linearGradient>
        <linearGradient id="cafeGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef8ee" /><stop offset="100%" stopColor="#fcedc7" />
        </linearGradient>
        <linearGradient id="stairsGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f0ecfe" /><stop offset="100%" stopColor="#ddd6fe" />
        </linearGradient>
        <linearGradient id="elevatorGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#dcfce7" /><stop offset="100%" stopColor="#bbf7d0" />
        </linearGradient>
        <linearGradient id="destGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e3a4f" /><stop offset="100%" stopColor="#162d3d" />
        </linearGradient>
        <linearGradient id="highlightGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3d5a70" /><stop offset="100%" stopColor="#2d4a5e" />
        </linearGradient>

        {/* User arrow */}
        <radialGradient id="arrowGrad" cx="50%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#2dd4bf" /><stop offset="100%" stopColor="#0d9488" />
        </radialGradient>
        <radialGradient id="beamGrad" cx="50%" cy="0%" r="100%">
          <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#14b8a6" stopOpacity="0" />
        </radialGradient>
      </defs>
    );
  }

  // ─── Corridors (grey roads) ─────────────────────────────────
  function renderCorridors() {
    return rooms.filter(r => r.type === "hallway").map(room => (
      <g key={`corridor-${room.id}`}>
        <rect x={room.x} y={room.y} width={room.w} height={room.h} rx={3} fill="#e8ecf1" />
        {room.h > room.w ? (
          <line x1={room.x + room.w / 2} y1={room.y + 8} x2={room.x + room.w / 2} y2={room.y + room.h - 8}
            stroke="#d5dae2" strokeWidth={1} strokeDasharray="6 4" strokeLinecap="round" />
        ) : (
          <line x1={room.x + 8} y1={room.y + room.h / 2} x2={room.x + room.w - 8} y2={room.y + room.h / 2}
            stroke="#d5dae2" strokeWidth={1} strokeDasharray="6 4" strokeLinecap="round" />
        )}
        <text x={room.x + room.w / 2} y={room.y + room.h / 2} textAnchor="middle" dominantBaseline="central"
          fill="#8b95a5" fontSize={navigationMode ? 7 : 9} fontFamily="system-ui, -apple-system, sans-serif" fontWeight={500}
          style={{ pointerEvents: "none" }}>{labelFor(room.id, room.label)}</text>

        {/* Congestion overlay for corridors */}
        {congestionOverlay && room.congestion && room.congestion !== "low" && (
          <rect x={room.x + 1} y={room.y + 1} width={room.w - 2} height={room.h - 2} rx={2}
            fill={getCongestionColor(room.congestion)} style={{ pointerEvents: "none" }} />
        )}
      </g>
    ));
  }

  // ─── Building walls (thick boundary lines) ─────────────────
  function renderBuildingWalls() {
    const wallStroke = "#8b95a5";
    const wallW = 2.5;
    const iw = wallW - 0.5; // internal wall width
    const dg = 10; // door gap half-width
    return (
      <g>
        {/* ── Outer perimeter ── */}
        <line x1={20} y1={20} x2={420} y2={20} stroke={wallStroke} strokeWidth={wallW} strokeLinecap="round" />
        <line x1={20} y1={20} x2={20} y2={250} stroke={wallStroke} strokeWidth={wallW} strokeLinecap="round" />
        <line x1={420} y1={20} x2={420} y2={230} stroke={wallStroke} strokeWidth={wallW} strokeLinecap="round" />
        {/* Bottom left column */}
        <line x1={20} y1={250} x2={140} y2={250} stroke={wallStroke} strokeWidth={wallW} strokeLinecap="round" />
        {/* Bottom lab */}
        <line x1={190} y1={300} x2={300} y2={300} stroke={wallStroke} strokeWidth={wallW} strokeLinecap="round" />
        {/* Lab right edge down */}
        <line x1={300} y1={250} x2={300} y2={300} stroke={wallStroke} strokeWidth={iw} strokeLinecap="round" />
        {/* Lab left edge down */}
        <line x1={190} y1={230} x2={190} y2={300} stroke={wallStroke} strokeWidth={iw} strokeLinecap="round" />

        {/* ── Left column horizontal dividers ── */}
        <line x1={20} y1={95} x2={140} y2={95} stroke={wallStroke} strokeWidth={iw} strokeLinecap="round" />
        <line x1={20} y1={175} x2={140} y2={175} stroke={wallStroke} strokeWidth={iw} strokeLinecap="round" />

        {/* ── Middle column horizontal dividers ── */}
        <line x1={190} y1={105} x2={300} y2={105} stroke={wallStroke} strokeWidth={iw} strokeLinecap="round" />
        <line x1={190} y1={200} x2={300} y2={200} stroke={wallStroke} strokeWidth={iw} strokeLinecap="round" />

        {/* ── Middle column left edge (x=190) with door gaps for Study B & Room 207 ── */}
        {/* study2-door at y=62, room207-door at y=152 */}
        <line x1={190} y1={20} x2={190} y2={62 - dg} stroke={wallStroke} strokeWidth={iw} strokeLinecap="round" />
        <line x1={190} y1={62 + dg} x2={190} y2={105} stroke={wallStroke} strokeWidth={iw} strokeLinecap="round" />
        <line x1={190} y1={105} x2={190} y2={152 - dg} stroke={wallStroke} strokeWidth={iw} strokeLinecap="round" />
        <line x1={190} y1={152 + dg} x2={190} y2={200} stroke={wallStroke} strokeWidth={iw} strokeLinecap="round" />

        {/* ── Middle column right edge (x=300) with door gap for study-2 (Room 301 on floor 3) at y=62 ── */}
        <line x1={300} y1={20} x2={300} y2={62 - dg} stroke={wallStroke} strokeWidth={iw} strokeLinecap="round" />
        <line x1={300} y1={62 + dg} x2={300} y2={250} stroke={wallStroke} strokeWidth={iw} strokeLinecap="round" />

        {/* ── Right column horizontal dividers ── */}
        <line x1={340} y1={75} x2={420} y2={75} stroke={wallStroke} strokeWidth={iw} strokeLinecap="round" />
        <line x1={340} y1={135} x2={420} y2={135} stroke={wallStroke} strokeWidth={iw} strokeLinecap="round" />
        <line x1={340} y1={183} x2={420} y2={183} stroke={wallStroke} strokeWidth={iw} strokeLinecap="round" />
        {/* NO wall at y=230 between south hall and elevator — open passage */}

        {/* ── Right column left edge (x=340) with door gaps ── */}
        {/* restroom-door y=47, cafe-door y=105, stairs-door y=159, elevator-door y=206 */}
        <line x1={340} y1={20} x2={340} y2={47 - dg} stroke={wallStroke} strokeWidth={iw} strokeLinecap="round" />
        <line x1={340} y1={47 + dg} x2={340} y2={75} stroke={wallStroke} strokeWidth={iw} strokeLinecap="round" />
        <line x1={340} y1={75} x2={340} y2={105 - dg} stroke={wallStroke} strokeWidth={iw} strokeLinecap="round" />
        <line x1={340} y1={105 + dg} x2={340} y2={135} stroke={wallStroke} strokeWidth={iw} strokeLinecap="round" />
        <line x1={340} y1={135} x2={340} y2={159 - dg} stroke={wallStroke} strokeWidth={iw} strokeLinecap="round" />
        <line x1={340} y1={159 + dg} x2={340} y2={183} stroke={wallStroke} strokeWidth={iw} strokeLinecap="round" />
        <line x1={340} y1={183} x2={340} y2={206 - dg} stroke={wallStroke} strokeWidth={iw} strokeLinecap="round" />
        {/* Stop wall before south hall — open passage from south hall to east hall/elevator */}
        <line x1={340} y1={206 + dg} x2={340} y2={215 - dg} stroke={wallStroke} strokeWidth={iw} strokeLinecap="round" />
      </g>
    );
  }

  // ─── Rooms ──────────────────────────────────────────────────
  function renderRoom(room: Room) {
    if (room.type === "hallway") return null;
    const isHovered = hoveredRoom === room.id;
    const isHighlighted = highlightRoom === room.id;
    const isDestination = destinationRoom === room.id;
    const icon = getRoomIcon(room.type);
    const textColor = isDestination ? "#fff" : "#334155";
    const fontSize = navigationMode ? (room.w > 100 ? 9 : 7) : (room.w > 100 ? 11 : 9);

    let fill: string;
    if (isDestination) fill = "url(#destGrad)";
    else if (isHighlighted) fill = "url(#highlightGrad)";
    else if (isHovered) fill = "#eef2f7";
    else {
      switch (room.type) {
        case "restroom": fill = "url(#restroomGrad)"; break;
        case "cafe": fill = "url(#cafeGrad)"; break;
        case "stairs": fill = "url(#stairsGrad)"; break;
        case "elevator": fill = "url(#elevatorGrad)"; break;
        default: fill = "url(#roomGrad)";
      }
    }

    const wallColor = isDestination ? "#0d9488" : isHighlighted ? "#475569" : "#b0b8c4";
    const shadow = isDestination ? "url(#destGlow)" : isHovered ? "url(#roomShadowHover)" : "url(#roomShadow)";

    return (
      <g key={room.id} className="cursor-pointer"
        onMouseEnter={() => setHoveredRoom(room.id)}
        onMouseLeave={() => setHoveredRoom(null)}
        onClick={() => onRoomClick?.(room.id)}>
        <rect x={room.x} y={room.y} width={room.w} height={room.h} rx={4} fill={fill} filter={shadow}
          style={{ transition: "all 0.2s" }} />
        <rect x={room.x} y={room.y} width={room.w} height={room.h} rx={4} fill="none" stroke={wallColor}
          strokeWidth={isDestination ? 3 : isHighlighted ? 2.5 : 2} style={{ transition: "all 0.2s" }} />
        <line x1={room.x + 6} y1={room.y + 1.5} x2={room.x + room.w - 6} y2={room.y + 1.5}
          stroke="rgba(255,255,255,0.7)" strokeWidth={1} strokeLinecap="round" />

        {/* Door gap — rendered on the side facing the hall */}
        {room.doorSide === "right" && (
          <rect x={room.x + room.w - 1.5} y={room.y + room.h / 2 - 10} width={3} height={20} fill="#e8ecf1" rx={1} />
        )}
        {room.doorSide === "left" && (
          <rect x={room.x - 1.5} y={room.y + room.h / 2 - 10} width={3} height={20} fill="#e8ecf1" rx={1} />
        )}
        {room.doorSide === "top" && (
          <rect x={room.x + room.w / 2 - 10} y={room.y - 1.5} width={20} height={3} fill="#e8ecf1" rx={1} />
        )}
        {room.doorSide === "bottom" && (
          <rect x={room.x + room.w / 2 - 10} y={room.y + room.h - 1.5} width={20} height={3} fill="#e8ecf1" rx={1} />
        )}
        {!room.doorSide && room.w > 60 && (
          <rect x={room.x + room.w / 2 - 10} y={room.y - 1.5} width={20} height={3} fill="#e8ecf1" rx={1} />
        )}
        {/* study-2 has a second door on the east side (used as Room 301 entry on floor 3) */}
        {room.id === "study-2" && (
          <rect x={room.x + room.w - 1.5} y={room.y + room.h / 2 - 10} width={3} height={20} fill="#e8ecf1" rx={1} />
        )}

        {/* Congestion */}
        {congestionOverlay && room.congestion && room.congestion !== "low" && (
          <rect x={room.x + 2} y={room.y + 2} width={room.w - 4} height={room.h - 4} rx={3}
            fill={getCongestionColor(room.congestion)} style={{ pointerEvents: "none" }} />
        )}
        {congestionOverlay && room.congestion === "high" && (
          <g style={{ pointerEvents: "none" }}>
            <rect x={room.x + room.w - 20} y={room.y + 5} width={14} height={14} rx={7} fill="#f97316" />
            <text x={room.x + room.w - 13} y={room.y + 12} textAnchor="middle" dominantBaseline="central"
              fill="white" fontSize={9} fontWeight={700}>!</text>
          </g>
        )}

        {/* Stairs hatching */}
        {room.type === "stairs" && (
          <g opacity={0.4} style={{ pointerEvents: "none" }}>
            {[0, 1, 2, 3, 4].map(i => (
              <line key={i} x1={room.x + 12} y1={room.y + 10 + i * 8} x2={room.x + room.w - 12} y2={room.y + 10 + i * 8}
                stroke="#8b7fcf" strokeWidth={1.5} strokeLinecap="round" />
            ))}
          </g>
        )}

        {/* Accessibility */}
        {showAccessibility && room.accessible && (
          <g style={{ pointerEvents: "none" }}>
            <rect x={room.x + 5} y={room.y + room.h - 19} width={14} height={14} rx={7} fill="#0d9488" opacity={0.85} />
            <text x={room.x + 12} y={room.y + room.h - 12} textAnchor="middle" dominantBaseline="central"
              fill="white" fontSize={7.5}>♿</text>
          </g>
        )}

        {/* Label — counter-rotate in nav mode so text stays readable */}
        <g transform={navigationMode
          ? `translate(${room.x + room.w / 2}, ${room.y + room.h / 2 - (icon ? 7 : 0)}) rotate(${-worldRotation})`
          : `translate(${room.x + room.w / 2}, ${room.y + room.h / 2 - (icon ? 7 : 0)})`
        }>
          <text x={0} y={0} textAnchor="middle" dominantBaseline="central"
            fill={textColor} fontSize={fontSize}
            fontFamily="system-ui, -apple-system, sans-serif"
            fontWeight={isDestination || isHighlighted ? 700 : 500}
            style={{ pointerEvents: "none", letterSpacing: "0.01em" }}>
            {labelFor(room.id, room.label)}
          </text>
        </g>
        {icon && (
          <g transform={navigationMode
            ? `translate(${room.x + room.w / 2}, ${room.y + room.h / 2 + 10}) rotate(${-worldRotation})`
            : `translate(${room.x + room.w / 2}, ${room.y + room.h / 2 + 10})`
          }>
            <text x={0} y={0} textAnchor="middle" dominantBaseline="central"
              fill={textColor} fontSize={navigationMode ? 10 : 13} style={{ pointerEvents: "none" }}>
              {icon}
            </text>
          </g>
        )}

        {/* Destination pin */}
        {isDestination && (
          <g style={{ pointerEvents: "none" }}>
            <ellipse cx={room.x + room.w / 2} cy={room.y - 2} rx={7} ry={2.5} fill="rgba(20,184,166,0.2)" />
            <circle cx={room.x + room.w / 2} cy={room.y - 16} r={10} fill="#14b8a6" stroke="#fff" strokeWidth={3} />
            <circle cx={room.x + room.w / 2} cy={room.y - 16} r={3.5} fill="#fff" />
            <line x1={room.x + room.w / 2} y1={room.y - 6} x2={room.x + room.w / 2} y2={room.y - 2} stroke="#14b8a6" strokeWidth={2.5} />
          </g>
        )}
      </g>
    );
  }

  // ─── Route (Google Maps thick road style) ───────────────────
  function renderRoute() {
    if (!showRoute || computedRoute.length < 2) return null;
    const userPt = interpolatePath(computedRoute, routeProgress);
    let totalLen = 0;
    const segLens: number[] = [];
    for (let i = 1; i < computedRoute.length; i++) {
      segLens.push(Math.hypot(computedRoute[i].x - computedRoute[i - 1].x, computedRoute[i].y - computedRoute[i - 1].y));
      totalLen += segLens[segLens.length - 1];
    }
    const targetDist = routeProgress * totalLen;
    const walked: RoutePoint[] = [computedRoute[0]];
    const remaining: RoutePoint[] = [];
    let acc = 0, splitDone = false;
    for (let i = 0; i < segLens.length; i++) {
      if (!splitDone && acc + segLens[i] >= targetDist) {
        walked.push(userPt);
        remaining.push(userPt);
        splitDone = true;
        remaining.push(computedRoute[i + 1]);
      } else if (splitDone) {
        remaining.push(computedRoute[i + 1]);
      } else {
        walked.push(computedRoute[i + 1]);
      }
      acc += segLens[i];
    }
    if (!splitDone) { walked.push(userPt); remaining.push(userPt); }

    const toPath = (pts: RoutePoint[]) => pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
    const walkedD = walked.length >= 2 ? toPath(walked) : "";
    const remainD = remaining.length >= 2 ? toPath(remaining) : "";

    const routeW = navigationMode ? 12 : 10;
    const centerW = navigationMode ? 2.5 : 2;
    const glowW = navigationMode ? 26 : 22;

    return (
      <g>
        {remainD && (
          <>
            <path d={remainD} fill="none" stroke="rgba(20,184,166,0.1)" strokeWidth={glowW} strokeLinecap="round" strokeLinejoin="round" />
            <path d={remainD} fill="none" stroke="#14b8a6" strokeWidth={routeW} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} filter="url(#routeGlow)" />
            <path d={remainD} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={centerW} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="8 12">
              <animate attributeName="stroke-dashoffset" from="40" to="0" dur="2s" repeatCount="indefinite" />
            </path>
          </>
        )}
        {walkedD && (
          <>
            <path d={walkedD} fill="none" stroke="#94a3b8" strokeWidth={routeW - 2} strokeLinecap="round" strokeLinejoin="round" opacity={0.2} />
            <path d={walkedD} fill="none" stroke="rgba(148,163,184,0.1)" strokeWidth={centerW} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="4 8" />
          </>
        )}
        {!navigationMode && (
          <>
            <circle cx={computedRoute[0].x} cy={computedRoute[0].y} r={6} fill="#475569" stroke="#fff" strokeWidth={2.5} />
            <circle cx={computedRoute[computedRoute.length - 1].x} cy={computedRoute[computedRoute.length - 1].y} r={6} fill="#14b8a6" stroke="#fff" strokeWidth={2.5} />
          </>
        )}
      </g>
    );
  }

  // ─── User: Google Maps directional arrow ────────────────────
  function renderUser() {
    if (!userPosition) return null;
    const px = userPosition.x;
    const py = userPosition.y;
    const pulseR = navigationMode ? 26 : 22;
    const pulseDelta = navigationMode ? 10 : 8;
    const animPulseR = pulseR + Math.sin(pulsePhase) * pulseDelta;
    const pulseOp = 0.15 - Math.sin(pulsePhase) * 0.06;

    // Arrow shape — points RIGHT (0°)
    const s = navigationMode ? 16 : 14;
    const arrowPath = `M ${s} 0 L ${-s * 0.55} ${s * 0.55} Q ${-s * 0.15} 0 ${-s * 0.55} ${-s * 0.55} Z`;

    // In NAV MODE: The world group rotates by worldRotation around the user.
    // The arrow is INSIDE the world group but we want it to appear pointing UP.
    // World rotates by worldRotation = -(90 + headingDeg)
    // Arrow's own rotation = headingDeg
    // Apparent = headingDeg + worldRotation = headingDeg - 90 - headingDeg = -90 (UP!) ✓
    const arrowRotation = headingDeg;

    // Direction cone
    const coneLen = navigationMode ? 70 : 50;
    const coneSpread = 0.45;
    const cx1 = px + Math.cos(headingRad - coneSpread) * coneLen;
    const cy1 = py + Math.sin(headingRad - coneSpread) * coneLen;
    const cx2 = px + Math.cos(headingRad + coneSpread) * coneLen;
    const cy2 = py + Math.sin(headingRad + coneSpread) * coneLen;

    return (
      <g>
        {/* Direction cone */}
        <path
          d={`M ${px} ${py} L ${cx1} ${cy1} A ${coneLen} ${coneLen} 0 0 1 ${cx2} ${cy2} Z`}
          fill="url(#beamGrad)" opacity={navigationMode ? 0.8 : 0.6}
        />
        {/* Pulse ring */}
        <circle cx={px} cy={py} r={animPulseR} fill="none" stroke="#14b8a6" strokeWidth={2} opacity={pulseOp} />
        {/* Shadow */}
        <ellipse cx={px + 1} cy={py + 4} rx={s * 0.7} ry={s * 0.35} fill="rgba(0,0,0,0.08)" />
        {/* White backing */}
        <circle cx={px} cy={py} r={s + 4} fill="#fff" filter="url(#userGlow)" />
        {/* Arrow */}
        <g transform={`translate(${px}, ${py}) rotate(${arrowRotation})`}>
          <path d={arrowPath} fill="url(#arrowGrad)" stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
        </g>
      </g>
    );
  }

  // ─── Decision point ─────────────────────────────────────────
  function renderDecisionPoint() {
    if (!decisionPoint) return null;
    const pulse = 14 + Math.sin(pulsePhase * 2) * 5;
    return (
      <g>
        <circle cx={decisionPoint.x} cy={decisionPoint.y} r={pulse} fill="rgba(249,115,22,0.08)" />
        <circle cx={decisionPoint.x} cy={decisionPoint.y} r={12} fill="#f97316" stroke="#fff" strokeWidth={3} filter="url(#roomShadow)" />
        <text x={decisionPoint.x} y={decisionPoint.y} textAnchor="middle" dominantBaseline="central"
          fill="white" fontSize={12} fontWeight={700}>?</text>
      </g>
    );
  }

  // ─── Friends ────────────────────────────────────────────────
  function renderFriendMarkers() {
    return friendMarkers.map(friend => (
      <g key={friend.id}>
        <ellipse cx={friend.x} cy={friend.y + 18} rx={10} ry={3} fill="rgba(0,0,0,0.06)" />
        <circle cx={friend.x} cy={friend.y} r={15} fill="#f97316" stroke="#fff" strokeWidth={3} filter="url(#roomShadow)" />
        <text x={friend.x} y={friend.y} textAnchor="middle" dominantBaseline="central"
          fill="white" fontSize={9} fontWeight={700}>{friend.avatar}</text>
        {/* Counter-rotate label in nav mode */}
        <g transform={navigationMode
          ? `translate(${friend.x}, ${friend.y + 25}) rotate(${-worldRotation})`
          : `translate(${friend.x}, ${friend.y + 25})`
        }>
          <rect x={-22} y={-7} width={44} height={14} rx={7} fill="rgba(255,255,255,0.92)" stroke="#d1d5db" strokeWidth={0.5} />
          <text x={0} y={0} textAnchor="middle" dominantBaseline="central"
            fill="#475569" fontSize={8} fontWeight={600} style={{ pointerEvents: "none" }}>
            {friend.name.split(" ")[0]}
          </text>
        </g>
      </g>
    ));
  }

  // ─── Render ─────────────────────────────────────────────────
  return (
    <svg
      ref={svgRef}
      viewBox={initialViewBox}
      className="w-full h-full"
      style={{ transition: "viewBox 0.6s" }}
    >
      {renderDefs()}

      {/* World group — rotates in navigation mode */}
      <g
        id="world-group"
        transform={navigationMode
          ? `rotate(${worldRotation}, ${userPosition.x}, ${userPosition.y})`
          : undefined
        }
        style={{ transition: "transform 0.4s ease-out" }}
      >
        {/* Floor */}
        <rect x="-200" y="-200" width="900" height="800" fill="url(#floorTile)" />

        {/* Building outline */}
        <rect x="14" y="14" width="412" height="296" rx={8} fill="none"
          stroke="#c8ced8" strokeWidth={1} strokeDasharray="4 3" opacity={0.35} />

        {/* Corridors */}
        {renderCorridors()}

        {/* Building walls */}
        {renderBuildingWalls()}

        {/* Rooms */}
        {rooms.map(r => renderRoom(r))}

        {/* Route */}
        {renderRoute()}
        {renderDecisionPoint()}
        {renderFriendMarkers()}
        {renderUser()}
      </g>

      {/* Legend (not rotated) — only in overview */}
      {!navigationMode && showAccessibility && (
        <g transform="translate(14, 378)">
          <rect x={-4} y={-9} width={190} height={18} rx={9} fill="rgba(255,255,255,0.85)" />
          <circle cx={6} cy={0} r={4} fill="#0d9488" opacity={0.85} />
          <text x={14} y={0} dominantBaseline="central" fill="#64748b" fontSize={7} fontWeight={500}>♿ Accessible</text>
          {congestionOverlay && (
            <>
              <circle cx={80} cy={0} r={4} fill="#f97316" />
              <text x={88} y={0} dominantBaseline="central" fill="#64748b" fontSize={7} fontWeight={500}>Crowded</text>
              <circle cx={135} cy={0} r={4} fill="#eab308" opacity={0.75} />
              <text x={143} y={0} dominantBaseline="central" fill="#64748b" fontSize={7} fontWeight={500}>Moderate</text>
            </>
          )}
        </g>
      )}

      {/* Scale — only in overview */}
      {!navigationMode && (
        <g transform="translate(400, 388)">
          <rect x={-4} y={-13} width={70} height={22} rx={9} fill="rgba(255,255,255,0.85)" />
          <line x1={0} y1={0} x2={60} y2={0} stroke="#94a3b8" strokeWidth={1.5} />
          <line x1={0} y1={-3} x2={0} y2={3} stroke="#94a3b8" strokeWidth={1.5} />
          <line x1={60} y1={-3} x2={60} y2={3} stroke="#94a3b8" strokeWidth={1.5} />
          <text x={30} y={-5} textAnchor="middle" fill="#94a3b8" fontSize={7} fontWeight={500}>10 m</text>
        </g>
      )}
    </svg>
  );
}