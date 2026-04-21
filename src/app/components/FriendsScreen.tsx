import { useState } from "react";
import { useNavigate } from "react-router";
import { Search, Star, MapIcon, Clock, MessageCircle, Navigation, Sparkles } from "lucide-react";
import { BottomNav } from "./BottomNav";

interface Friend {
  id: string;
  name: string;
  username: string;
  location: string;
  floor?: number;
  status: "available" | "busy" | "in-class" | "offline";
  lastSeen?: string;
  mutualFriends: number;
  isStarred: boolean;
  avatar: string;
}

export function FriendsScreen() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [showStarredOnly, setShowStarredOnly] = useState(false);

  const friends: Friend[] = [
    { 
      id: "1", 
      name: "James Park", 
      username: "@jamespark",
      location: "Columbia Library - Floor 3", 
      floor: 3,
      status: "available", 
      lastSeen: "Now",
      mutualFriends: 12,
      isStarred: true,
      avatar: "JP" 
    },
    { 
      id: "2", 
      name: "Sarah Chen", 
      username: "@sarahc",
      location: "Student Center Cafe", 
      floor: 1,
      status: "busy", 
      lastSeen: "2 min ago",
      mutualFriends: 8,
      isStarred: true,
      avatar: "SC" 
    },
    { 
      id: "3", 
      name: "Mike Rodriguez", 
      username: "@mikerod",
      location: "Science Building - Lab 201", 
      floor: 2,
      status: "in-class", 
      lastSeen: "15 min ago",
      mutualFriends: 5,
      isStarred: false,
      avatar: "MR" 
    },
    { 
      id: "4", 
      name: "Emma Wilson", 
      username: "@emmaw",
      location: "Not in mapped space", 
      status: "offline", 
      lastSeen: "1 hour ago",
      mutualFriends: 3,
      isStarred: false,
      avatar: "EW" 
    },
  ];

  const filteredFriends = friends
    .filter(f => showStarredOnly ? f.isStarred : true)
    .filter(f => 
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.username.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => b.mutualFriends - a.mutualFriends); // Sort by mutual friends

  const starredCount = friends.filter(f => f.isStarred).length;
  const onlineCount = friends.filter(f => f.status !== "offline").length;

  const getStatusColor = (status: Friend["status"]) => {
    switch (status) {
      case "available": return "bg-[#14b8a6]";
      case "busy": return "bg-[#f97316]";
      case "in-class": return "bg-[#475569]";
      case "offline": return "bg-[#94a3b8]";
    }
  };

  const getStatusLabel = (status: Friend["status"]) => {
    switch (status) {
      case "available": return "Available";
      case "busy": return "Busy";
      case "in-class": return "In Class";
      case "offline": return "Offline";
    }
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#f8fafc] to-white">
      {/* Fixed Header */}
      <div className="shrink-0 px-5 pt-14 pb-4 bg-[#f8fafc] border-b border-[#e2e8f0] z-30">
        <h1 className="text-2xl font-bold mb-1 text-[#1e293b]">Your Friends</h1>
        <p className="text-sm text-[#64748b] mb-4">Connect with friends on campus</p>

        {/* Search Bar */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94a3b8]" />
          <input
            type="text"
            placeholder="Search by username..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-3 py-3 text-sm bg-white border-2 border-[#e2e8f0] rounded-[16px] focus:outline-none focus:border-[#14b8a6] transition-colors"
          />
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => navigate("/friend-map")}
            className="bg-gradient-to-br from-[#14b8a6] to-[#0d9488] text-white rounded-[16px] p-3.5 flex items-center justify-center gap-2 hover:shadow-xl active:scale-[0.98] transition-all shadow-md"
          >
            <MapIcon className="w-5 h-5" />
            <span className="text-sm font-semibold">Friend Map</span>
          </button>
          <button
            onClick={() => setShowStarredOnly(!showStarredOnly)}
            className={`rounded-[16px] p-3.5 flex items-center justify-center gap-2 transition-all active:scale-[0.98] font-semibold text-sm shadow-md ${
              showStarredOnly 
                ? "bg-gradient-to-br from-[#f97316] to-[#ea580c] text-white" 
                : "bg-white border-2 border-[#e2e8f0] text-[#475569] hover:border-[#14b8a6]"
            }`}
          >
            <Star className={`w-5 h-5 ${showStarredOnly ? "fill-white" : ""}`} />
            <span>
              Starred ({starredCount})
            </span>
          </button>
        </div>

        {/* Online Status Bar */}
        <div className="mt-4 bg-gradient-to-r from-[#ccfbf1] to-[#99f6e4] border-2 border-[#5eead4] rounded-[16px] p-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-[#14b8a6] rounded-full animate-pulse shadow-sm shadow-teal-500/50" />
            <span className="text-sm font-semibold text-[#0d9488]">
              {onlineCount} friend{onlineCount !== 1 ? "s" : ""} online now!
            </span>
          </div>
          {showStarredOnly && (
            <button
              onClick={() => setShowStarredOnly(false)}
              className="text-xs text-[#0d9488] font-semibold underline"
            >
              Show All
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-2">
        {/* Friends List */}
        <div className="px-5 pt-4">
          {filteredFriends.length > 0 ? (
            <div className="space-y-3">
              {filteredFriends.map((friend) => (
                <div
                  key={friend.id}
                  onClick={() => navigate(`/friend-profile/${friend.id}`)}
                  className="bg-white border-2 border-[#e2e8f0] rounded-[20px] p-5 hover:border-[#14b8a6] hover:shadow-xl transition-all cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    {/* Avatar */}
                    <div className="relative">
                      <div className={`w-14 h-14 rounded-[18px] flex items-center justify-center text-white text-base font-bold shadow-md ${
                        friend.status === "offline" ? "bg-gradient-to-br from-[#94a3b8] to-[#64748b]" : "bg-gradient-to-br from-[#334155] to-[#475569]"
                      }`}>
                        {friend.avatar}
                      </div>
                      {/* Status indicator */}
                      <div className={`absolute -bottom-1 -right-1 w-5 h-5 ${getStatusColor(friend.status)} rounded-full border-2 border-white shadow-sm`} />
                      {/* Starred badge */}
                      {friend.isStarred && (
                        <div className="absolute -top-1 -left-1 w-6 h-6 bg-gradient-to-br from-[#f97316] to-[#ea580c] rounded-full flex items-center justify-center shadow-md">
                          <Star className="w-3.5 h-3.5 fill-white text-white" />
                        </div>
                      )}
                    </div>

                    {/* Friend Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-base text-[#1e293b]">{friend.name}</h3>
                        <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${
                          friend.status === "available" ? "bg-[#ccfbf1] text-[#0d9488]" :
                          friend.status === "busy" ? "bg-[#ffedd5] text-[#ea580c]" :
                          friend.status === "in-class" ? "bg-[#e2e8f0] text-[#475569]" :
                          "bg-[#f1f5f9] text-[#64748b]"
                        }`}>
                          {getStatusLabel(friend.status)}
                        </span>
                      </div>
                      <p className="text-xs text-[#94a3b8] mb-2">{friend.username}</p>
                      
                      {/* Location */}
                      <div className="flex items-center gap-1 text-xs text-[#64748b] mb-2">
                        <MapIcon className="w-3.5 h-3.5 text-[#14b8a6]" />
                        <span className="truncate">{friend.location}</span>
                      </div>

                      {/* Mutual friends & Last seen */}
                      <div className="flex items-center gap-3 text-xs text-[#94a3b8]">
                        <span className="font-medium">{friend.mutualFriends} mutual</span>
                        <span className="w-1 h-1 rounded-full bg-[#cbd5e1]" />
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{friend.lastSeen}</span>
                        </div>
                      </div>
                    </div>

                    {/* Quick Actions */}
                    {friend.status !== "offline" && (
                      <div className="flex flex-col gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/navigate?friend=${friend.id}`);
                          }}
                          className="p-2.5 bg-gradient-to-br from-[#14b8a6] to-[#0d9488] rounded-[14px] hover:shadow-md shadow-sm transition-all"
                        >
                          <Navigation className="w-4 h-4 text-white" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                          className="p-2.5 bg-[#f1f5f9] rounded-[14px] hover:bg-[#e2e8f0] transition-colors"
                        >
                          <MessageCircle className="w-4 h-4 text-[#475569]" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-gradient-to-br from-[#e2e8f0] to-[#cbd5e1] rounded-[20px] flex items-center justify-center mx-auto mb-4">
                <Search className="w-10 h-10 text-[#94a3b8]" />
              </div>
              <p className="text-base font-semibold text-[#475569] mb-2">No friends found</p>
              <p className="text-sm text-[#94a3b8]">Try a different search term</p>
            </div>
          )}
        </div>

        {/* Friend Requests Section */}
        <div className="px-5 pt-6 pb-4">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-[#f97316]" />
            <h3 className="font-bold text-base text-[#1e293b]">Friend Requests</h3>
          </div>
          <div className="bg-gradient-to-br from-[#f1f5f9] to-[#e2e8f0] border-2 border-[#cbd5e1] rounded-[18px] p-6 text-center">
            <p className="text-sm text-[#64748b]">No pending requests right now</p>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}