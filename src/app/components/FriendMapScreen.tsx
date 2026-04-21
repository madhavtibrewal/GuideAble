import { useState } from "react";
import { useNavigate } from "react-router";
import { Search, ArrowLeft, Settings, Users, Navigation as NavIcon, Locate, Plus, Minus, Accessibility } from "lucide-react";
import { FloorPlan2D } from "./FloorPlan2D";
import { BottomNav } from "./BottomNav";

interface FriendMarker {
  id: string;
  name: string;
  avatar: string;
  x: number;
  y: number;
  status: "available" | "busy" | "in-class";
  floor: number;
}

export function FriendMapScreen() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [currentFloor, setCurrentFloor] = useState(2);
  const [zoom, setZoom] = useState(1);
  const [selectedFriend, setSelectedFriend] = useState<FriendMarker | null>(null);

  const friendMarkers: FriendMarker[] = [
    { id: "1", name: "James Park", avatar: "JP", x: 325, y: 67, status: "available", floor: 3 },
    { id: "2", name: "Sarah Chen", avatar: "SC", x: 100, y: 170, status: "busy", floor: 1 },
    { id: "3", name: "Mike Rodriguez", avatar: "MR", x: 220, y: 130, status: "in-class", floor: 2 },
  ];

  const friendsOnCurrentFloor = friendMarkers.filter(f => f.floor === currentFloor);

  const getStatusColor = (status: FriendMarker["status"]) => {
    switch (status) {
      case "available": return "bg-[#14b8a6]";
      case "busy": return "bg-[#f97316]";
      case "in-class": return "bg-[#475569]";
    }
  };

  const friendMarkersForMap = friendsOnCurrentFloor.map(f => ({
    id: f.id,
    name: f.name,
    avatar: f.avatar,
    x: f.x,
    y: f.y,
  }));

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Fixed Header */}
      <div className="shrink-0 px-5 pt-14 pb-3 bg-white border-b border-[#e2e8f0] z-30">
        <div className="flex items-center gap-3 mb-3">
          <button onClick={() => navigate("/friends")} className="p-2 hover:bg-[#f1f5f9] rounded-lg -ml-2">
            <ArrowLeft className="w-5 h-5 text-[#475569]" />
          </button>
          <h1 className="text-lg font-bold flex-1 text-[#1e293b]">Friend Map</h1>
        </div>

        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94a3b8]" />
          <input
            type="text"
            placeholder="Search friends..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-3 py-2.5 text-sm border-2 border-[#e2e8f0] rounded-[16px] focus:outline-none focus:border-[#14b8a6]"
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-[#64748b]">
            <Users className="w-4 h-4 text-[#14b8a6]" />
            <span className="font-medium">
              {friendsOnCurrentFloor.length} friend{friendsOnCurrentFloor.length !== 1 ? "s" : ""} on this floor
            </span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Map */}
        <div className="relative flex-1 min-h-[400px] bg-[#fafbfc]">
          {/* Floor Selector */}
          <div className="absolute top-3 left-3 z-20 bg-white rounded-lg shadow-md border border-[#e2e8f0] overflow-hidden">
            {[3, 2, 1].map((f) => (
              <button
                key={f}
                onClick={() => setCurrentFloor(f)}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  currentFloor === f ? "bg-gradient-to-br from-[#14b8a6] to-[#0d9488] text-white" : "bg-white text-[#475569] hover:bg-[#f8fafc]"
                } ${f !== 1 ? "border-b border-[#e2e8f0]" : ""}`}
              >
                Floor {f}
              </button>
            ))}
          </div>

          {/* Zoom */}
          <div className="absolute top-3 right-3 z-20 flex flex-col gap-1">
            <button onClick={() => setZoom(Math.min(zoom + 0.2, 2))} className="w-9 h-9 bg-white rounded-lg shadow-md flex items-center justify-center border border-[#e2e8f0]">
              <Plus className="w-5 h-5 text-[#475569]" />
            </button>
            <button onClick={() => setZoom(Math.max(zoom - 0.2, 0.5))} className="w-9 h-9 bg-white rounded-lg shadow-md flex items-center justify-center border border-[#e2e8f0]">
              <Minus className="w-5 h-5 text-[#475569]" />
            </button>
          </div>

          <div className="absolute bottom-3 right-3 z-20">
            <button onClick={() => setZoom(1)} className="w-10 h-10 bg-gradient-to-br from-[#14b8a6] to-[#0d9488] rounded-full shadow-lg flex items-center justify-center border-2 border-white">
              <Locate className="w-5 h-5 text-white" />
            </button>
          </div>

          <div className="w-full h-full" style={{ transform: `scale(${zoom})`, transformOrigin: "center", transition: "transform 0.2s" }}>
            <FloorPlan2D
              showRoute={false}
              routeProgress={0}
              userPosition={{ x: 100, y: 70 }}
              showAccessibility={true}
              congestionOverlay={true}
              friendMarkers={friendMarkersForMap}
            />
          </div>
        </div>

        {/* Selected Friend Card */}
        {selectedFriend && (
          <div className="absolute bottom-24 left-5 right-5 bg-white rounded-[20px] shadow-2xl border-2 border-[#e2e8f0] z-30 p-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-br from-[#334155] to-[#475569] rounded-full flex items-center justify-center text-white text-sm font-bold">
                  {selectedFriend.avatar}
                </div>
                <div className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 ${getStatusColor(selectedFriend.status)} rounded-full border-2 border-white`} />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-sm text-[#1e293b] mb-1">{selectedFriend.name}</h3>
                <p className="text-xs text-[#64748b]">Floor {selectedFriend.floor}</p>
              </div>
              <button
                onClick={() => navigate(`/navigate?friend=${selectedFriend.id}`)}
                className="px-4 py-2 bg-gradient-to-r from-[#14b8a6] to-[#0d9488] text-white rounded-[14px] text-sm font-bold flex items-center gap-2 shadow-md"
              >
                <NavIcon className="w-4 h-4" />
                Go
              </button>
            </div>
          </div>
        )}

        {/* Legend */}
        <div className="px-5 py-3 bg-white border-t border-[#e2e8f0]">
          <div className="flex items-center justify-around text-xs">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-[#14b8a6] rounded-full" />
              <span className="text-[#64748b]">Available</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-[#f97316] rounded-full" />
              <span className="text-[#64748b]">Busy</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-[#475569] rounded-full" />
              <span className="text-[#64748b]">In Class</span>
            </div>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
