import { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router";
import {
  X, ArrowUp, CornerDownRight, Navigation, CheckCircle,
  AlertTriangle, Accessibility, Users, Route,
  Locate, Plus, Minus, Compass, Coffee, Sparkles, TreePine, List,
  Map, Navigation2, ArrowUpCircle
} from "lucide-react";
import { BottomNav } from "./BottomNav";
import { FloorPlan2D, rooms, crossFloorRooms, buildRoute } from "./FloorPlan2D";

interface DecisionOption {
  id: string;
  label: string;
  sublabel: string;
  icon: string;
  accessible: boolean;
  timeDiff: string;
  badge?: string;
}

interface DiscoveryNudge {
  id: string;
  icon: "coffee" | "sparkle" | "compass" | "tree";
  message: string;
  submessage?: string;
  color: string;
}

type NudgeId = "familiar" | "cafe-above" | "congestion" | "friend-nearby";

// Which overlays fire for which destinations. Rooms not listed fall back to an
// empty set — quick trips like "restroom" get no popups at all.
const destinationPopups: Record<string, Set<NudgeId>> = {
  "room-207": new Set(["congestion", "friend-nearby"]),
  "study-1": new Set(["familiar"]),
  "study-2": new Set(["cafe-above"]),
  "reading": new Set(["familiar", "friend-nearby"]),
  "lab": new Set(["familiar", "congestion"]),
  "cafe": new Set(["friend-nearby"]),
  "restroom": new Set(),
  "elevator": new Set(),
  "stairs": new Set(),
};

function generateInstructions(destLabel: string) {
  return [
    { text: "Head straight through the lobby", icon: "straight" as const },
    { text: "Continue down Main Hall", icon: "straight" as const },
    { text: "Turn right at the corridor", icon: "right" as const },
    { text: `Approaching ${destLabel}`, icon: "straight" as const },
    { text: "You've arrived!", icon: "arrive" as const },
  ];
}

function generateTransportInstructions(transportLabel: string) {
  return [
    { text: "Head straight through the lobby", icon: "straight" as const },
    { text: "Continue down Main Hall", icon: "straight" as const },
    { text: "Turn right at the corridor", icon: "right" as const },
    { text: `Approaching ${transportLabel}`, icon: "straight" as const },
    { text: `Enter the ${transportLabel.toLowerCase()}`, icon: "arrive" as const },
  ];
}

function generatePostTransitionInstructions(destLabel: string, transportLabel: string) {
  return [
    { text: `Exit the ${transportLabel.toLowerCase()}`, icon: "straight" as const },
    { text: "Head down the corridor", icon: "straight" as const },
    { text: "Turn toward the main hall", icon: "right" as const },
    { text: `Approaching ${destLabel}`, icon: "straight" as const },
    { text: "You've arrived!", icon: "arrive" as const },
  ];
}

type NavPhase = "to-transport" | "transitioning" | "to-destination" | "arrived";

export function NavigationScreen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const destId = searchParams.get("dest") || "room-207";
  const destFloor = parseInt(searchParams.get("destFloor") || "2", 10);
  const startFloor = 2;
  const isCrossFloor = destFloor !== startFloor;

  const crossFloorRoom = crossFloorRooms.find((r) => r.id === destId);
  const baseRoom = rooms.find((r) => r.id === destId);
  const destLabel = crossFloorRoom?.label || baseRoom?.label || "Room 207";

  // ─── Cross-floor state ─────────────────────────────────────
  const [navPhase, setNavPhase] = useState<NavPhase>(
    isCrossFloor ? "to-transport" : "to-destination"
  );
  const [transport, setTransport] = useState<"elevator" | "stairs">("elevator");
  const [showTransportChoice, setShowTransportChoice] = useState(isCrossFloor);
  const [currentFloor, setCurrentFloor] = useState(startFloor);

  // ─── Core nav state ────────────────────────────────────────
  const [routeProgress, setRouteProgress] = useState(0);
  const [arrived, setArrived] = useState(false);
  const [isRecalculating, setIsRecalculating] = useState(false);
  const [showAccessibility, setShowAccessibility] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [showFriendsOnMap, setShowFriendsOnMap] = useState(false);
  const [showStepList, setShowStepList] = useState(false);
  const [navMode, setNavMode] = useState(true);

  // Destination-specific popup set. Cross-floor: treat as empty for phase 1
  // (keep the transport journey clean); resume the destination's set once
  // we've transitioned onto the target floor.
  const popupsForDest = useMemo(() => {
    if (isCrossFloor && navPhase !== "to-destination") return new Set<NudgeId>();
    const key = crossFloorRoom?.floorMapEquivalent || destId;
    return destinationPopups[key] ?? new Set<NudgeId>();
  }, [destId, isCrossFloor, navPhase]);

  const [activeDecision, setActiveDecision] = useState<{
    question: string;
    options: DecisionOption[];
  } | null>(null);
  const [decisionsMade, setDecisionsMade] = useState<Set<string>>(new Set());
  const [congestionAlert, setCongestionAlert] = useState(false);
  const [congestionDismissed, setCongestionDismissed] = useState(false);
  const [activeNudge, setActiveNudge] = useState<DiscoveryNudge | null>(null);
  const [nudgesDismissed, setNudgesDismissed] = useState<Set<string>>(new Set());
  const [friendNearby, setFriendNearby] = useState<{
    name: string; avatar: string; x: number; y: number; eta: string;
  } | null>(null);

  const allFriends = [
    { id: "sarah", name: "Sarah Chen", avatar: "SC", x: 325, y: 67 },
    { id: "james", name: "James Park", avatar: "JP", x: 100, y: 260 },
  ];

  // Effective destination used by the map/route in the current phase.
  // Phase 1 (to-transport): route to the chosen elevator/stairs on floor 2.
  // Phase 3 (to-destination, cross-floor): reuse the floor-equivalent room
  // as a visual proxy on the redrawn map.
  const effectiveDestId = useMemo(() => {
    if (isCrossFloor && navPhase === "to-transport") return transport;
    if (isCrossFloor && navPhase === "to-destination") {
      return crossFloorRoom?.floorMapEquivalent || destId;
    }
    return destId;
  }, [destId, isCrossFloor, navPhase, transport, crossFloorRoom]);

  const effectiveDestRoom = rooms.find((r) => r.id === effectiveDestId);
  const effectiveDestLabel =
    navPhase === "to-transport"
      ? (transport === "elevator" ? "Elevator" : "Stairs")
      : destLabel;

  // Where the user's journey begins in the current phase.
  // Phase 1: the lobby (entry point). Phase 3 (post-transition): the
  // elevator/stairs waypoint on the new floor — the user has just stepped out.
  const userStartPos = useMemo(() => {
    if (isCrossFloor && navPhase === "to-destination") {
      return transport === "elevator" ? { x: 380, y: 206 } : { x: 380, y: 159 };
    }
    return { x: 100, y: 70 };
  }, [isCrossFloor, navPhase, transport]);

  const totalDist = useMemo(() => {
    if (!effectiveDestRoom) return 150;
    const dx = effectiveDestRoom.x + effectiveDestRoom.w / 2 - userStartPos.x;
    const dy = effectiveDestRoom.y + effectiveDestRoom.h / 2 - userStartPos.y;
    return Math.round(Math.hypot(dx, dy) * 0.5);
  }, [effectiveDestId, userStartPos]);

  const instructions = useMemo(
    () =>
      navPhase === "to-transport"
        ? generateTransportInstructions(effectiveDestLabel)
        : isCrossFloor && navPhase === "to-destination"
        ? generatePostTransitionInstructions(effectiveDestLabel, transport === "elevator" ? "Elevator" : "Stairs")
        : generateInstructions(effectiveDestLabel),
    [effectiveDestLabel, navPhase, isCrossFloor, transport]
  );
  const distanceRemaining = Math.max(0, Math.round(totalDist * (1 - routeProgress)));
  const timeRemaining = Math.max(1, Math.ceil(distanceRemaining / 80));
  const currentStep = Math.min(
    instructions.length - 1,
    Math.floor(routeProgress * instructions.length)
  );

  // A *decision* (pick elevator or stairs) genuinely blocks because it needs
  // user input. Transient overlays (nudges, congestion, friend) no longer
  // block — they auto-dismiss.
  const isBusy = !!activeDecision || navPhase === "transitioning" || showTransportChoice;

  // ─── Auto-progress ─────────────────────────────────────────
  useEffect(() => {
    if (arrived || isRecalculating || isBusy) return;
    const interval = setInterval(() => {
      setRouteProgress((prev) => {
        const next = prev + 0.005;
        if (next >= 1) {
          // Cross-floor phase 1 → trigger transition instead of arriving.
          if (isCrossFloor && navPhase === "to-transport") return 1;
          setArrived(true);
          return 1;
        }
        return next;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [arrived, isRecalculating, isBusy, isCrossFloor, navPhase]);

  // ─── Cross-floor phase machine ─────────────────────────────
  useEffect(() => {
    if (isCrossFloor && navPhase === "to-transport" && routeProgress >= 1) {
      setNavPhase("transitioning");
    }
  }, [isCrossFloor, navPhase, routeProgress]);

  useEffect(() => {
    if (navPhase !== "transitioning") return;
    const t = setTimeout(() => {
      setCurrentFloor(destFloor);
      setRouteProgress(0);
      setArrived(false);
      setNudgesDismissed(new Set());
      setDecisionsMade(new Set());
      setNavPhase("to-destination");
    }, 2600);
    return () => clearTimeout(t);
  }, [navPhase, destFloor]);

  // ─── Popup timers (auto-dismiss so nav continues) ──────────
  const nudgeTimerRef = useRef<number | null>(null);
  useEffect(() => {
    if (!activeNudge) return;
    nudgeTimerRef.current = window.setTimeout(() => {
      setNudgesDismissed((prev) => new Set(prev).add(activeNudge.id));
      setActiveNudge(null);
    }, 2200);
    return () => {
      if (nudgeTimerRef.current) window.clearTimeout(nudgeTimerRef.current);
    };
  }, [activeNudge]);

  useEffect(() => {
    if (!congestionAlert) return;
    const t = window.setTimeout(() => {
      setCongestionAlert(false);
      setCongestionDismissed(true);
    }, 3000);
    return () => window.clearTimeout(t);
  }, [congestionAlert]);

  useEffect(() => {
    if (!friendNearby) return;
    const t = window.setTimeout(() => setFriendNearby(null), 2800);
    return () => window.clearTimeout(t);
  }, [friendNearby]);

  const showNudge = (nudge: DiscoveryNudge) => {
    if (activeDecision || showTransportChoice) return;
    setActiveNudge(nudge);
  };

  const dismissNudge = () => {
    if (activeNudge) {
      setNudgesDismissed((prev) => new Set(prev).add(activeNudge.id));
      setActiveNudge(null);
    }
  };

  // ─── Popup trigger timeline (gated by destinationPopups) ───
  useEffect(() => {
    if (!popupsForDest.has("familiar")) return;
    if (routeProgress >= 0.15 && routeProgress < 0.18 &&
        !nudgesDismissed.has("familiar") && !activeNudge) {
      showNudge({
        id: "familiar",
        icon: "compass",
        message: "You've passed through here 3 times this week",
        submessage: "You're becoming a regular explorer!",
        color: "#14b8a6",
      });
    }
  }, [routeProgress, popupsForDest]);

  useEffect(() => {
    if (!popupsForDest.has("congestion")) return;
    if (routeProgress >= 0.40 && routeProgress < 0.43 && !congestionDismissed) {
      dismissNudge();
      setCongestionAlert(true);
    }
  }, [routeProgress, popupsForDest]);

  useEffect(() => {
    if (!popupsForDest.has("cafe-above")) return;
    if (routeProgress >= 0.78 && routeProgress < 0.81 &&
        !nudgesDismissed.has("cafe-above") && !activeNudge) {
      showNudge({
        id: "cafe-above",
        icon: "coffee",
        message: "Quiet café on Floor 3, just above you",
        submessage: "Less crowded than the one ahead",
        color: "#f97316",
      });
    }
  }, [routeProgress, popupsForDest]);

  useEffect(() => {
    if (!popupsForDest.has("friend-nearby")) return;
    if (routeProgress >= 0.92 && routeProgress < 0.95 &&
        !friendNearby && !activeDecision) {
      dismissNudge();
      setFriendNearby({
        name: "Sarah Chen", avatar: "SC", x: 325, y: 67, eta: "2 min",
      });
    }
  }, [routeProgress, popupsForDest]);

  // ─── Handlers ─────────────────────────────────────────────
  const handleEndNavigation = () => navigate("/map");
  const handleReroute = () => {
    setIsRecalculating(true);
    setCongestionAlert(false);
    setCongestionDismissed(true);
    setTimeout(() => {
      setRouteProgress(Math.max(0, routeProgress - 0.05));
      setArrived(false);
      setIsRecalculating(false);
    }, 1500);
  };
  const handleDismissCongestion = () => {
    setCongestionAlert(false);
    setCongestionDismissed(true);
  };
  const handleDecision = (group: string) => {
    setDecisionsMade((prev) => new Set(prev).add(group));
    setActiveDecision(null);
  };
  const handleMeetFriend = () => setFriendNearby(null);

  const handleChooseTransport = (choice: "elevator" | "stairs") => {
    setTransport(choice);
    setShowTransportChoice(false);
    setRouteProgress(0);
    setArrived(false);
  };

  const stepIcon = instructions[currentStep]?.icon;
  const decisionPointOnMap = activeDecision ? { x: 390, y: 195, label: "?" } : null;
  const friendMarkersOnMap = showFriendsOnMap
    ? allFriends
    : friendNearby
    ? [{ id: "sarah", name: friendNearby.name, avatar: friendNearby.avatar, x: friendNearby.x, y: friendNearby.y }]
    : [];

  const userPos = useMemo(() => {
    const route = buildRoute(userStartPos, effectiveDestId);
    if (route.length < 2) return userStartPos;
    const idx = Math.min(route.length - 1, Math.floor(routeProgress * (route.length - 1)));
    const nextIdx = Math.min(route.length - 1, idx + 1);
    const frac = routeProgress * (route.length - 1) - idx;
    return {
      x: route[idx].x + (route[nextIdx].x - route[idx].x) * frac,
      y: route[idx].y + (route[nextIdx].y - route[idx].y) * frac,
    };
  }, [routeProgress, effectiveDestId, userStartPos]);

  const getNudgeIcon = (icon: string) => {
    switch (icon) {
      case "coffee": return <Coffee className="w-4 h-4 text-white" />;
      case "sparkle": return <Sparkles className="w-4 h-4 text-white" />;
      case "tree": return <TreePine className="w-4 h-4 text-white" />;
      default: return <Compass className="w-4 h-4 text-white" />;
    }
  };

  const activeDecisionGroup = activeDecision ? "vertical" : "";

  // Subtitle under the destination label reflects the current phase.
  const headerSubtitle = arrived
    ? "You've arrived!"
    : isRecalculating
    ? "Finding a better path..."
    : navPhase === "transitioning"
    ? `Transitioning to Floor ${destFloor}...`
    : navPhase === "to-transport"
    ? `Heading to ${effectiveDestLabel} · ${timeRemaining} min`
    : `${timeRemaining} min · ${distanceRemaining} ft`;

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="shrink-0 px-4 pt-12 pb-2 bg-white/95 backdrop-blur-md z-30 border-b border-[#e2e8f0]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <div className="w-7 h-7 bg-gradient-to-br from-[#14b8a6] to-[#0d9488] rounded-lg flex items-center justify-center shrink-0">
              <Navigation className="w-3.5 h-3.5 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#1e293b] truncate">
                {destLabel}
                {isCrossFloor && (
                  <span className="ml-1.5 text-[9px] px-1.5 py-0.5 bg-[#6366f1] text-white rounded-full font-semibold align-middle">
                    Floor {destFloor}
                  </span>
                )}
              </p>
              <p className="text-[10px] text-[#64748b]">{headerSubtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setShowAccessibility(!showAccessibility)}
              className={`p-1.5 rounded-lg transition-all ${showAccessibility ? "bg-[#14b8a6] text-white" : "bg-[#f1f5f9] text-[#64748b]"}`}
            >
              <Accessibility className="w-4 h-4" />
            </button>
            <button onClick={handleEndNavigation} className="p-1.5 hover:bg-[#f1f5f9] rounded-lg">
              <X className="w-5 h-5 text-[#64748b]" />
            </button>
          </div>
        </div>
        {/* Progress */}
        <div className="mt-2 flex gap-1">
          {instructions.map((_, i) => (
            <div
              key={i}
              className={`flex-1 h-1 rounded-full transition-all duration-500 ${i <= currentStep ? "bg-[#14b8a6]" : "bg-[#e2e8f0]"}`}
            />
          ))}
        </div>
      </div>

      {/* Map area */}
      <div className="relative flex-1 overflow-hidden">
        {/* ===== TOP OVERLAYS ===== */}
        <div className="absolute top-2 left-3 right-14 z-20">
          {activeNudge && !congestionAlert && !activeDecision && !friendNearby && (
            <div
              className="backdrop-blur-md rounded-[14px] px-3 py-2.5 shadow-lg border"
              style={{ backgroundColor: "rgba(255,255,255,0.92)", borderColor: `${activeNudge.color}30` }}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: `linear-gradient(135deg, ${activeNudge.color}, ${activeNudge.color}cc)` }}
                >
                  {getNudgeIcon(activeNudge.icon)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-bold text-[#1e293b] leading-tight">{activeNudge.message}</p>
                  {activeNudge.submessage && (
                    <p className="text-[10px] text-[#64748b] leading-tight">{activeNudge.submessage}</p>
                  )}
                </div>
                <button onClick={dismissNudge} className="shrink-0 p-0.5">
                  <X className="w-3.5 h-3.5 text-[#94a3b8]" />
                </button>
              </div>
            </div>
          )}

          {congestionAlert && (
            <div className="bg-white/95 backdrop-blur-md border-2 border-[#f97316] rounded-[14px] p-3 shadow-lg">
              <div className="flex items-start gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-[#f97316] to-[#ea580c] rounded-lg flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-bold text-[#1e293b]">Congestion ahead near Café</p>
                  <div className="flex gap-2 mt-2">
                    <button onClick={handleReroute} className="px-3 py-1.5 bg-gradient-to-r from-[#14b8a6] to-[#0d9488] text-white rounded-lg text-[10px] font-bold">Reroute me</button>
                    <button onClick={handleDismissCongestion} className="px-3 py-1.5 bg-[#f1f5f9] text-[#475569] rounded-lg text-[10px] font-semibold">Keep going</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {friendNearby && !activeDecision && (
            <div className="bg-white/95 backdrop-blur-md border-2 border-[#f97316] rounded-[14px] p-3 shadow-lg">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 bg-gradient-to-br from-[#f97316] to-[#ea580c] rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0">
                  {friendNearby.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-[#1e293b]">{friendNearby.name} is {friendNearby.eta} away</p>
                  <p className="text-[10px] text-[#64748b]">Midpoint found nearby</p>
                </div>
                <div className="flex gap-1.5">
                  <button onClick={handleMeetFriend} className="px-2.5 py-1.5 bg-gradient-to-r from-[#f97316] to-[#ea580c] text-white rounded-lg text-[10px] font-bold">Meet up</button>
                  <button onClick={() => setFriendNearby(null)} className="p-1 bg-[#f1f5f9] rounded-lg">
                    <X className="w-3.5 h-3.5 text-[#94a3b8]" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ===== TRANSPORT CHOICE (cross-floor start) ===== */}
        {showTransportChoice && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/25 backdrop-blur-sm">
            <div className="bg-white mx-4 rounded-[20px] p-5 shadow-2xl max-w-sm w-full border-2 border-[#6366f1]">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-gradient-to-br from-[#6366f1] to-[#4f46e5] rounded-lg flex items-center justify-center">
                  <ArrowUpCircle className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#1e293b]">{destLabel} is on Floor {destFloor}</p>
                  <p className="text-[10px] text-[#64748b]">Pick how you'd like to go up</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleChooseTransport("elevator")}
                  className="flex-1 p-3 rounded-[14px] border-2 border-[#14b8a6] bg-[#f0fdfa] hover:bg-[#ccfbf1] text-left active:scale-[0.98] transition-all"
                >
                  <span className="text-[9px] px-2 py-0.5 bg-[#14b8a6] text-white rounded-full font-bold mb-1.5 inline-block">♿ Accessible</span>
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-xs font-bold text-[#1e293b]">Elevator</span>
                  </div>
                  <p className="text-[10px] text-[#64748b]">Wait ~30s · all floors</p>
                </button>
                <button
                  onClick={() => handleChooseTransport("stairs")}
                  className="flex-1 p-3 rounded-[14px] border-2 border-[#e2e8f0] bg-white hover:bg-[#f8fafc] text-left active:scale-[0.98] transition-all"
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-xs font-bold text-[#1e293b]">Stairs</span>
                  </div>
                  <p className="text-[10px] text-[#64748b]">Faster · {Math.abs(destFloor - startFloor)} flight{Math.abs(destFloor - startFloor) > 1 ? "s" : ""}</p>
                  <p className="text-[10px] font-bold mt-1 text-[#14b8a6]">-1 min</p>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ===== FLOOR TRANSITION OVERLAY ===== */}
        {navPhase === "transitioning" && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-gradient-to-br from-[#6366f1] to-[#4f46e5]">
            <div className="text-center text-white">
              <div className="relative w-20 h-20 mx-auto mb-4">
                <div className="absolute inset-0 rounded-full border-4 border-white/30" />
                <div className="absolute inset-0 rounded-full border-4 border-t-white animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <ArrowUpCircle className="w-10 h-10 text-white" />
                </div>
              </div>
              <p className="text-lg font-bold">Floor {startFloor} → Floor {destFloor}</p>
              <p className="text-xs text-white/80 mt-1">
                Taking the {transport}... hold tight
              </p>
            </div>
          </div>
        )}

        {/* ===== DECISION LAYER (in-route forks, not floor change) ===== */}
        {activeDecision && (
          <div className="absolute bottom-2 left-3 right-3 z-20">
            <div className="bg-white/95 backdrop-blur-md border-2 border-[#f97316] rounded-[16px] p-4 shadow-2xl">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 bg-gradient-to-br from-[#f97316] to-[#ea580c] rounded-lg flex items-center justify-center">
                  <Route className="w-4 h-4 text-white" />
                </div>
                <p className="text-sm font-bold text-[#1e293b]">{activeDecision.question}</p>
              </div>
              <div className="flex gap-2">
                {activeDecision.options.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => handleDecision(activeDecisionGroup)}
                    className={`flex-1 p-3 rounded-[14px] border-2 text-left transition-all active:scale-[0.98] ${
                      opt.accessible ? "border-[#14b8a6] bg-[#f0fdfa] hover:bg-[#ccfbf1]" : "border-[#e2e8f0] bg-white hover:bg-[#f8fafc]"
                    }`}
                  >
                    {opt.badge && (
                      <span className="text-[9px] px-2 py-0.5 bg-[#14b8a6] text-white rounded-full font-bold mb-1.5 inline-block">
                        {opt.badge}
                      </span>
                    )}
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="text-xs font-bold text-[#1e293b]">{opt.label}</span>
                    </div>
                    <p className="text-[10px] text-[#64748b]">{opt.sublabel}</p>
                    <p className={`text-[10px] font-bold mt-1 ${opt.timeDiff.startsWith("-") ? "text-[#14b8a6]" : "text-[#f97316]"}`}>
                      {opt.timeDiff}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ===== FLOATING INSTRUCTION ===== */}
        {!activeDecision && navPhase !== "transitioning" && !showTransportChoice && (
          <div className="absolute bottom-3 left-3 right-16 z-10">
            <div className="bg-white/92 backdrop-blur-md rounded-[14px] px-3 py-2.5 shadow-lg border border-[#e2e8f0] flex items-center gap-2.5">
              <div className="p-1.5 bg-gradient-to-br from-[#334155] to-[#475569] rounded-lg shrink-0">
                {stepIcon === "right" ? (
                  <CornerDownRight className="w-4 h-4 text-white" />
                ) : stepIcon === "arrive" ? (
                  <CheckCircle className="w-4 h-4 text-[#14b8a6]" />
                ) : (
                  <ArrowUp className="w-4 h-4 text-white" />
                )}
              </div>
              <p className="text-xs font-bold text-[#1e293b] flex-1 min-w-0 truncate">{instructions[currentStep].text}</p>
              <span className="text-[10px] text-[#64748b] font-semibold shrink-0 tabular-nums">
                {arrived ? "Here!" : `${timeRemaining} min`}
              </span>
              <button onClick={() => setShowStepList(!showStepList)} className="p-1 hover:bg-[#f1f5f9] rounded-md shrink-0">
                <List className="w-3.5 h-3.5 text-[#94a3b8]" />
              </button>
            </div>
          </div>
        )}

        {/* ===== STEP LIST MODAL ===== */}
        {showStepList && (
          <div className="absolute inset-0 z-30 flex items-end justify-center">
            <div className="absolute inset-0 bg-black/20" onClick={() => setShowStepList(false)} />
            <div className="relative bg-white rounded-t-[20px] w-full max-w-md p-5 pb-8 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-[#1e293b]">All steps</h3>
                <button onClick={() => setShowStepList(false)} className="p-1 hover:bg-[#f1f5f9] rounded-lg">
                  <X className="w-5 h-5 text-[#94a3b8]" />
                </button>
              </div>
              <div className="space-y-3">
                {instructions.map((inst, i) => (
                  <div key={i} className={`flex items-center gap-3 ${i <= currentStep ? "opacity-100" : "opacity-40"}`}>
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                        i < currentStep ? "bg-[#14b8a6] text-white" : i === currentStep ? "bg-[#f97316] text-white" : "bg-[#e2e8f0] text-[#94a3b8]"
                      }`}
                    >
                      {i < currentStep ? <CheckCircle className="w-3.5 h-3.5" /> : <span className="text-[10px] font-bold">{i + 1}</span>}
                    </div>
                    <span className={`text-sm ${i === currentStep ? "font-bold text-[#1e293b]" : "text-[#475569]"}`}>{inst.text}</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 mt-5">
                <button onClick={handleEndNavigation} className="flex-1 py-2.5 border-2 border-[#e2e8f0] rounded-[14px] text-xs font-semibold text-[#475569]">End navigation</button>
                <button
                  onClick={() => { handleReroute(); setShowStepList(false); }}
                  disabled={isRecalculating}
                  className="flex-1 py-2.5 bg-gradient-to-r from-[#14b8a6] to-[#0d9488] text-white rounded-[14px] text-xs font-bold"
                >
                  Re-route
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ===== MAP CONTROLS — top left ===== */}
        <div className="absolute top-2 left-3 z-10">
          <div className="bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-lg shadow-md border border-[#e2e8f0]">
            <span className="text-xs font-bold text-[#334155]">Floor {currentFloor}</span>
          </div>
        </div>

        {/* ===== MAP CONTROLS — top right ===== */}
        <div className="absolute top-2 right-3 z-10 flex flex-col gap-1">
          {!navMode && (
            <>
              <button onClick={() => setZoom(Math.min(zoom + 0.2, 2))} className="w-8 h-8 bg-white/90 backdrop-blur-sm rounded-lg shadow-md flex items-center justify-center border border-[#e2e8f0]">
                <Plus className="w-4 h-4 text-[#475569]" />
              </button>
              <button onClick={() => setZoom(Math.max(zoom - 0.2, 0.6))} className="w-8 h-8 bg-white/90 backdrop-blur-sm rounded-lg shadow-md flex items-center justify-center border border-[#e2e8f0]">
                <Minus className="w-4 h-4 text-[#475569]" />
              </button>
            </>
          )}
        </div>

        {/* ===== VIEW TOGGLE: Nav mode ↔ Overview ===== */}
        <div className="absolute top-14 right-3 z-10">
          <button
            onClick={() => { setNavMode(!navMode); setZoom(1); }}
            className={`w-10 h-10 rounded-[14px] shadow-lg flex items-center justify-center border-2 transition-all active:scale-[0.94] ${
              navMode
                ? "bg-gradient-to-br from-[#14b8a6] to-[#0d9488] border-white text-white"
                : "bg-white/90 backdrop-blur-sm border-[#e2e8f0] text-[#475569]"
            }`}
            title={navMode ? "Switch to overview" : "Switch to navigation view"}
          >
            {navMode ? <Map className="w-5 h-5" /> : <Navigation2 className="w-5 h-5" />}
          </button>
        </div>

        {/* ===== Friends toggle ===== */}
        <div className="absolute bottom-16 left-3 z-10">
          <button
            onClick={() => setShowFriendsOnMap(!showFriendsOnMap)}
            className={`flex items-center gap-1.5 px-2.5 py-2 rounded-[12px] shadow-lg transition-all active:scale-[0.96] ${
              showFriendsOnMap ? "bg-gradient-to-br from-[#f97316] to-[#ea580c] text-white" : "bg-white/90 backdrop-blur-sm border border-[#e2e8f0] text-[#475569]"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span className="text-[10px] font-bold">{showFriendsOnMap ? "2 nearby" : "Friends"}</span>
          </button>
        </div>

        {/* ===== Recenter / Re-lock ===== */}
        <div className="absolute bottom-3 right-3 z-10">
          <button
            onClick={() => { setNavMode(true); setZoom(1); }}
            className="w-10 h-10 bg-gradient-to-br from-[#14b8a6] to-[#0d9488] rounded-full shadow-lg flex items-center justify-center border-2 border-white"
          >
            <Locate className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* ===== THE MAP ===== */}
        <div
          className="w-full h-full"
          style={{
            transform: navMode ? "none" : `scale(${zoom})`,
            transformOrigin: "center",
            transition: "transform 0.3s ease-out",
          }}
        >
          <FloorPlan2D
            showRoute
            routeProgress={routeProgress}
            destinationRoom={effectiveDestId}
            userPosition={userPos}
            userStartPos={userStartPos}
            floor={currentFloor}
            showAccessibility={showAccessibility}
            congestionOverlay={true}
            friendMarkers={friendMarkersOnMap}
            decisionPoint={decisionPointOnMap}
            navigationMode={navMode}
          />
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
