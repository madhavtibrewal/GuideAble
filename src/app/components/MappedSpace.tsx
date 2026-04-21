import { useState } from "react";
import { useNavigate } from "react-router";
import { Search, MapPin, Clock, Plus, Minus, Locate, ChevronDown, X, Bookmark, Accessibility, Users, AlertTriangle, UserCircle } from "lucide-react";
import { BottomNav } from "./BottomNav";
import { FloorPlan2D, rooms, crossFloorRooms } from "./FloorPlan2D";

const allSearchableRooms = [...rooms, ...crossFloorRooms];

function calculateWalkingTime(distance: number): number {
  return Math.max(1, Math.ceil(distance / 80));
}

function getRoomTag(type?: string): string {
  switch (type) {
    case "cafe": return "Moderate";
    case "restroom": return "Quick Stop";
    case "hallway": return "Corridor";
    case "elevator": return "Accessible";
    case "stairs": return "Stairs Only";
    default: return "Quiet";
  }
}

function getCongestionLabel(level?: string): { label: string; color: string } {
  switch (level) {
    case "high": return { label: "🔴 Crowded", color: "text-[#ea580c] bg-[#ffedd5]" };
    case "moderate": return { label: "🟡 Moderate", color: "text-[#d97706] bg-[#fef3c7]" };
    default: return { label: "🟢 Clear", color: "text-[#0d9488] bg-[#ccfbf1]" };
  }
}

export function MappedSpace() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDestination, setSelectedDestination] = useState<string | null>(null);
  const [currentFloor, setCurrentFloor] = useState(2);
  const [zoom, setZoom] = useState(1);
  const [showFloorDropdown, setShowFloorDropdown] = useState(false);
  const [selectedPOI, setSelectedPOI] = useState<string | null>(null);
  const [showAccessibility, setShowAccessibility] = useState(true);
  const [showCongestion, setShowCongestion] = useState(true);
  const [showFriendsOnMap, setShowFriendsOnMap] = useState(false);

  // Friends data for map overlay
  const friendsOnMap = [
    { id: "1", name: "James Park", avatar: "JP", x: 325, y: 67 },
    { id: "2", name: "Sarah Chen", avatar: "SC", x: 100, y: 170 },
    { id: "3", name: "Mike R.", avatar: "MR", x: 220, y: 130 },
  ];

  const quickActions = [
    { label: "Study Room A", value: "study-1" },
    { label: "Restrooms", value: "restroom" },
    { label: "Café", value: "cafe" },
    { label: "Room 207", value: "room-207" },
    { label: "Room 301", value: "room-301" },
    { label: "Lab", value: "lab" },
  ];

  const searchResults = searchQuery.trim()
    ? allSearchableRooms.filter(
        (r) =>
          r.type !== "hallway" &&
          r.label.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const handleSelectRoom = (roomId: string) => {
    setSelectedDestination(roomId);
    const room = allSearchableRooms.find((r) => r.id === roomId);
    if (room) setSearchQuery(room.label);
    setSelectedPOI(null);
  };

  const handlePOIClick = (roomId: string) => {
    setSelectedPOI(roomId);
    setSelectedDestination(null);
  };

  const handleStartNavigation = () => {
    if (selectedDestination) {
      const room = allSearchableRooms.find((r) => r.id === selectedDestination);
      const destFloor = room?.floor ?? 2;
      navigate(`/navigate?dest=${selectedDestination}&destFloor=${destFloor}`);
    }
  };

  const handleZoomIn = () => setZoom(Math.min(zoom + 0.2, 2));
  const handleZoomOut = () => setZoom(Math.max(zoom - 0.2, 0.5));
  const handleRecenter = () => setZoom(1);

  const selectedRoom = selectedPOI ? rooms.find(r => r.id === selectedPOI) : null;
  const selectedFullRoom = selectedDestination ? allSearchableRooms.find(r => r.id === selectedDestination) : null;
  const isCrossFloorDest = (selectedFullRoom?.floor ?? 2) !== 2;
  const previewDest = isCrossFloorDest ? "elevator" : selectedDestination;

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#f8fafc] to-white">
      {/* Fixed Header */}
      <div className="shrink-0 px-5 pt-14 pb-3 bg-[#f8fafc] border-b-2 border-[#e2e8f0] z-30">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-[#14b8a6] to-[#0d9488] rounded-[14px] flex items-center justify-center shadow-md shadow-teal-500/25">
              <span className="text-white font-bold text-base">G</span>
            </div>
            <span className="text-lg font-bold text-[#1e293b]">Campus Explorer</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setShowAccessibility(!showAccessibility)}
              className={`p-2 rounded-[12px] transition-all ${showAccessibility ? "bg-[#14b8a6] text-white shadow-md" : "bg-[#f1f5f9] text-[#64748b]"}`}
              title="Toggle accessibility cues"
            >
              <Accessibility className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowCongestion(!showCongestion)}
              className={`p-2 rounded-[12px] transition-all ${showCongestion ? "bg-[#f97316] text-white shadow-md" : "bg-[#f1f5f9] text-[#64748b]"}`}
              title="Toggle crowd levels"
            >
              <Users className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowFriendsOnMap(!showFriendsOnMap)}
              className={`p-2 rounded-[12px] transition-all ${showFriendsOnMap ? "bg-[#14b8a6] text-white shadow-md" : "bg-[#f1f5f9] text-[#64748b]"}`}
              title="Toggle friends on map"
            >
              <UserCircle className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-3 bg-gradient-to-r from-[#ccfbf1] to-[#99f6e4] border-2 border-[#5eead4] rounded-[14px] px-3 py-2">
          <MapPin className="w-4 h-4 text-[#0d9488]" />
          <span className="text-sm font-semibold text-[#0d9488]">Columbia Library</span>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94a3b8]" />
          <input
            type="text"
            placeholder="Where would you like to go?"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSelectedDestination(null);
            }}
            className="w-full pl-10 pr-3 py-3 text-sm bg-white border-2 border-[#e2e8f0] rounded-[16px] focus:outline-none focus:border-[#14b8a6] transition-colors"
          />
          {searchQuery.trim() && !selectedDestination && (
            <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-30 overflow-hidden max-h-64 overflow-y-auto">
              {searchResults.length > 0 ? (
                searchResults.map((r) => {
                  const roomFloor = r.floor ?? 2;
                  const isCrossFloor = roomFloor !== 2;
                  const dx = r.x + r.w / 2 - 100;
                  const dy = r.y + r.h / 2 - 70;
                  const distance = isCrossFloor ? 250 : Math.round(Math.hypot(dx, dy) * 0.5);
                  const walkTime = calculateWalkingTime(distance) + (isCrossFloor ? 2 : 0);
                  const congestion = getCongestionLabel(r.congestion);

                  return (
                    <button
                      key={r.id}
                      onClick={() => handleSelectRoom(r.id)}
                      className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-100 last:border-0"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{r.label}</span>
                          {r.accessible && showAccessibility && (
                            <span className="text-[9px] px-1.5 py-0.5 bg-[#0d9488] text-white rounded-full font-semibold">♿</span>
                          )}
                          {isCrossFloor && (
                            <span className="text-[9px] px-1.5 py-0.5 bg-[#6366f1] text-white rounded-full font-semibold">Floor {roomFloor}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-gray-600">
                          <Clock className="w-3 h-3" />
                          <span>{walkTime} min</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span>Floor {roomFloor}</span>
                        <span className="w-1 h-1 rounded-full bg-gray-300" />
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${congestion.color}`}>{congestion.label}</span>
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="px-4 py-6 text-center">
                  <p className="text-sm text-gray-600 mb-1">We couldn't find that location</p>
                  <p className="text-xs text-gray-500">Try a different search</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Quick Filters */}
        <div className="mt-3">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide">
            {quickActions.map((action) => {
              const room = allSearchableRooms.find(r => r.id === action.value);
              return (
                <button
                  key={action.value}
                  onClick={() => handleSelectRoom(action.value)}
                  className={`px-3.5 py-2 rounded-[14px] text-xs font-semibold transition-all whitespace-nowrap shadow-sm flex items-center gap-1.5 ${
                    selectedDestination === action.value
                      ? "bg-gradient-to-br from-[#14b8a6] to-[#0d9488] text-white shadow-md"
                      : "bg-white border-2 border-[#e2e8f0] text-[#475569] hover:border-[#14b8a6]"
                  }`}
                >
                  {action.label}
                  {showAccessibility && room?.accessible && selectedDestination !== action.value && (
                    <span className="text-[8px]">♿</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* 2D Map */}
        <div className="relative flex-1 min-h-[300px] bg-[#fafbfc]">
          {/* Floor Selector */}
          <div className="absolute top-3 left-3 z-20">
            <button
              onClick={() => setShowFloorDropdown(!showFloorDropdown)}
              className="bg-white/90 backdrop-blur-sm px-3 py-2 rounded-lg shadow-md flex items-center gap-2 border border-[#e2e8f0] hover:border-[#14b8a6] transition-colors"
            >
              <span className="text-sm font-bold text-[#334155]">Floor {currentFloor}</span>
              <ChevronDown className={`w-4 h-4 transition-transform text-[#64748b] ${showFloorDropdown ? "rotate-180" : ""}`} />
            </button>
            {showFloorDropdown && (
              <div className="absolute top-full left-0 mt-1 bg-white rounded-lg shadow-lg border border-[#e2e8f0] overflow-hidden min-w-[120px]">
                {[3, 2, 1].map((f) => (
                  <button
                    key={f}
                    onClick={() => { setCurrentFloor(f); setShowFloorDropdown(false); }}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-[#f8fafc] ${currentFloor === f ? "bg-[#f0fdfa] font-semibold text-[#0d9488]" : "text-[#475569]"}`}
                  >
                    Floor {f}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Zoom Controls */}
          <div className="absolute top-3 right-3 z-20 flex flex-col gap-1">
            <button onClick={handleZoomIn} className="w-8 h-8 bg-white/90 backdrop-blur-sm rounded-lg shadow-md flex items-center justify-center border border-[#e2e8f0]">
              <Plus className="w-4 h-4 text-[#475569]" />
            </button>
            <button onClick={handleZoomOut} className="w-8 h-8 bg-white/90 backdrop-blur-sm rounded-lg shadow-md flex items-center justify-center border border-[#e2e8f0]">
              <Minus className="w-4 h-4 text-[#475569]" />
            </button>
          </div>

          {/* Recenter */}
          <div className="absolute bottom-3 right-3 z-20">
            <button onClick={handleRecenter} className="w-10 h-10 bg-gradient-to-br from-[#14b8a6] to-[#0d9488] rounded-full shadow-lg flex items-center justify-center border-2 border-white">
              <Locate className="w-5 h-5 text-white" />
            </button>
          </div>

          {/* Map */}
          <div
            className="w-full h-full overflow-hidden"
            style={{ transform: `scale(${zoom})`, transformOrigin: "center", transition: "transform 0.2s" }}
          >
            <FloorPlan2D
              showRoute={!!previewDest}
              routeProgress={1}
              highlightRoom={previewDest || undefined}
              destinationRoom={previewDest || undefined}
              onRoomClick={handlePOIClick}
              userPosition={{ x: 100, y: 70 }}
              showAccessibility={showAccessibility}
              congestionOverlay={showCongestion}
              friendMarkers={showFriendsOnMap ? friendsOnMap : []}
            />
          </div>
        </div>

        {/* POI Detail Modal */}
        {selectedPOI && selectedRoom && (() => {
          const congestion = getCongestionLabel(selectedRoom.congestion);
          return (
            <div className="absolute bottom-20 left-5 right-5 bg-white rounded-[20px] shadow-2xl border-2 border-[#e2e8f0] z-30 p-4">
              <div className="flex items-start gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-base text-[#1e293b]">{selectedRoom.label}</h3>
                    {selectedRoom.accessible && (
                      <span className="text-[9px] px-1.5 py-0.5 bg-[#0d9488] text-white rounded-full font-bold">♿ Accessible</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#64748b] mb-3">
                    <span>Floor {currentFloor}</span>
                    <span className="w-1 h-1 rounded-full bg-[#cbd5e1]" />
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${congestion.color}`}>{congestion.label}</span>
                  </div>
                  {selectedRoom.congestion === "high" && (
                    <div className="flex items-center gap-1.5 mb-3 text-xs text-[#ea580c] bg-[#fff7ed] px-2.5 py-1.5 rounded-lg">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span className="font-medium">Currently crowded — expect delays</span>
                    </div>
                  )}
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setSelectedDestination(selectedPOI);
                        setSelectedPOI(null);
                      }}
                      className="flex-1 py-2.5 bg-gradient-to-r from-[#14b8a6] to-[#0d9488] text-white rounded-[14px] text-sm font-bold hover:shadow-lg shadow-md transition-all"
                    >
                      Navigate Here
                    </button>
                    <button className="px-3 py-2.5 border-2 border-[#e2e8f0] rounded-[14px] hover:bg-[#f8fafc]">
                      <Bookmark className="w-4 h-4 text-[#64748b]" />
                    </button>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedPOI(null)}
                  className="p-1 hover:bg-[#f1f5f9] rounded-lg"
                >
                  <X className="w-5 h-5 text-[#94a3b8]" />
                </button>
              </div>
            </div>
          );
        })()}

        {/* Start Navigation Button */}
        <div className="px-5 py-4 bg-white/95 backdrop-blur-md border-t-2 border-[#e2e8f0]">
          <button
            onClick={handleStartNavigation}
            disabled={!selectedDestination}
            className={`w-full py-4 rounded-[16px] text-base font-bold transition-all shadow-lg ${
              selectedDestination
                ? "bg-gradient-to-r from-[#14b8a6] to-[#0d9488] text-white active:scale-[0.98] hover:shadow-xl shadow-teal-500/30"
                : "bg-[#f1f5f9] text-[#94a3b8] cursor-not-allowed"
            }`}
          >
            {selectedDestination
              ? `Let's Go to ${allSearchableRooms.find((r) => r.id === selectedDestination)?.label}!`
              : "Pick a destination to start"}
          </button>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}