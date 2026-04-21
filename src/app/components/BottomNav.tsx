import { useNavigate, useLocation } from "react-router";
import { Home, Map, Users, User, BarChart3 } from "lucide-react";

export function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { path: "/", icon: Home, label: "Home" },
    { path: "/map", icon: Map, label: "Map" },
    { path: "/analytics", icon: BarChart3, label: "Analytics" },
    { path: "/friends", icon: Users, label: "Friends" },
    { path: "/profile", icon: User, label: "Profile" },
  ];

  return (
    <nav className="bg-white/95 backdrop-blur-md border-t-2 border-[#e2e8f0] px-3 pt-2 pb-6 flex justify-around items-center z-40 shadow-lg shrink-0">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive =
          location.pathname === item.path ||
          (item.path === "/map" && location.pathname === "/navigate") ||
          (item.path === "/friends" && (location.pathname.startsWith("/friend-map") || location.pathname.startsWith("/friend-profile")));

        return (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className={`flex flex-col items-center gap-1 relative transition-all ${
              isActive ? "scale-105" : ""
            }`}
          >
            {/* Active indicator dot */}
            {isActive && (
              <div className="absolute -top-2 w-1.5 h-1.5 rounded-full bg-[#14b8a6] shadow-sm shadow-teal-500/50" />
            )}
            
            {/* Icon with background for active state */}
            <div className={`rounded-[16px] p-2.5 transition-all ${
              isActive ? "bg-gradient-to-br from-[#14b8a6] to-[#0d9488] shadow-md shadow-teal-500/25" : "bg-transparent"
            }`}>
              <Icon
                className={`w-5 h-5 transition-colors ${
                  isActive ? "text-white" : "text-[#64748b]"
                }`}
              />
            </div>
            
            <span
              className={`text-[10px] transition-all ${
                isActive ? "text-[#14b8a6] font-semibold" : "text-[#94a3b8] font-normal"
              }`}
            >
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}