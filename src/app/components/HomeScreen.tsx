import { useNavigate } from "react-router";
import { MapPin, Navigation, Users, Compass, Clock, Tag } from "lucide-react";
import { BottomNav } from "./BottomNav";
import { ImageWithFallback } from "./figma/ImageWithFallback";

export function HomeScreen() {
  const navigate = useNavigate();

  const recommendations = [
    { 
      name: "Miller Theater", 
      category: "Event",
      description: "Live music performance tonight at 7 PM",
      distance: "3 min walk",
      status: "Open",
      image: "https://images.unsplash.com/photo-1722321974501-059dff03e970?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb25jZXJ0JTIwdGhlYXRlciUyMGF1ZGl0b3JpdW0lMjBpbnRlcmlvcnxlbnwxfHx8fDE3NzU0MTc2OTJ8MA&ixlib=rb-4.1.0&q=80&w=400"
    },
    { 
      name: "Cafe East", 
      category: "Food",
      description: "Coffee and pastries, less crowded now",
      distance: "5 min walk",
      status: "Open",
      image: "https://images.unsplash.com/photo-1638882267964-0d9764607947?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBjYWZlJTIwaW50ZXJpb3IlMjBjb2ZmZWV8ZW58MXx8fHwxNzc1NDE3NjkzfDA&ixlib=rb-4.1.0&q=80&w=400"
    },
  ];

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#f8fafc] to-white">
      {/* Fixed Header */}
      <div className="shrink-0 px-5 pt-14 pb-3 bg-[#f8fafc] z-30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-gradient-to-br from-[#14b8a6] to-[#0d9488] rounded-2xl flex items-center justify-center shadow-lg shadow-teal-500/25">
              <span className="text-white font-bold text-xl">G</span>
            </div>
            <span className="text-xl font-bold text-[#334155]">GuideAble</span>
          </div>
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1611034540516-665df2bbdfd9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBoZWFkc2hvdCUyMHBsYWNlaG9sZGVyJTIwYXZhdGFyfGVufDF8fHx8MTc3NTQxNzY5M3ww&ixlib=rb-4.1.0&q=80&w=200"
            alt="Profile"
            className="w-11 h-11 rounded-2xl object-cover border-2 border-[#cbd5e1] cursor-pointer hover:border-[#14b8a6] transition-all hover:shadow-lg"
            onClick={() => navigate("/profile")}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-2">
        {/* Greeting */}
        <div className="px-5 pt-3 pb-5">
          <h2 className="text-2xl font-bold mb-2 text-[#1e293b]">Welcome Back, Raul! 👋</h2>
          <p className="text-sm text-[#475569]">Let's discover what's around you today</p>
        </div>

        {/* Core Action Cards - Grid Layout */}
        <div className="px-5 mb-6">
          <div className="grid grid-cols-1 gap-4">
            {/* Navigate Card */}
            <button
              onClick={() => navigate("/map")}
              className="bg-gradient-to-br from-[#334155] to-[#475569] text-white rounded-[20px] p-6 text-left hover:shadow-2xl transition-all active:scale-[0.98] shadow-lg"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-[#14b8a6] rounded-[18px] flex items-center justify-center shadow-lg">
                  <Navigation className="w-8 h-8" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-xl mb-1">Start Navigating</h3>
                  <p className="text-sm text-[#cbd5e1]">Find your way anywhere on campus</p>
                </div>
              </div>
            </button>

            {/* Two Column Grid for Explore and Meet Up */}
            <div className="grid grid-cols-2 gap-4">
              {/* Explore Card */}
              <button
                onClick={() => navigate("/map")}
                className="bg-gradient-to-br from-[#14b8a6] to-[#0d9488] text-white rounded-[20px] p-5 text-left hover:shadow-xl transition-all active:scale-[0.98] shadow-md"
              >
                <div className="w-12 h-12 bg-white/25 backdrop-blur-sm rounded-[16px] flex items-center justify-center mb-4">
                  <Compass className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-base mb-1">Explore</h3>
                <p className="text-xs text-white/80">Discover new places</p>
              </button>

              {/* Meet Up Card */}
              <button
                onClick={() => navigate("/friends")}
                className="bg-gradient-to-br from-[#f97316] to-[#ea580c] text-white rounded-[20px] p-5 text-left hover:shadow-xl transition-all active:scale-[0.98] shadow-md"
              >
                <div className="w-12 h-12 bg-white/25 backdrop-blur-sm rounded-[16px] flex items-center justify-center mb-4">
                  <Users className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-base mb-1">Meet Up</h3>
                <p className="text-xs text-white/80">Find your friends</p>
              </button>
            </div>
          </div>
        </div>

        {/* Recommendations - Horizontal Scroll */}
        <div className="mb-6">
          <div className="px-5 mb-4">
            <h3 className="font-bold text-lg text-[#1e293b] mb-1">Explore Nearby</h3>
            <p className="text-sm text-[#64748b]">Popular spots worth checking out</p>
          </div>
          <div className="flex gap-4 px-5 overflow-x-auto scrollbar-hide">
            {recommendations.map((rec, index) => (
              <div
                key={index}
                onClick={() => navigate("/map")}
                className="flex-shrink-0 w-72 bg-white border-2 border-[#e2e8f0] rounded-[20px] overflow-hidden hover:border-[#14b8a6] hover:shadow-xl transition-all cursor-pointer"
              >
                <div className="h-36 bg-gradient-to-br from-[#e2e8f0] to-[#cbd5e1] overflow-hidden">
                  <ImageWithFallback
                    src={rec.image}
                    alt={rec.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-bold text-base flex-1 text-[#1e293b]">{rec.name}</h4>
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                      rec.status === "Open" 
                        ? "bg-[#ccfbf1] text-[#0d9488]" 
                        : "bg-[#fee2e2] text-[#dc2626]"
                    }`}>
                      {rec.status}
                    </span>
                  </div>
                  <p className="text-sm text-[#64748b] mb-4">{rec.description}</p>
                  <div className="flex items-center gap-4 text-xs text-[#64748b]">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-[#14b8a6]" />
                      <span className="font-medium">{rec.distance}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Tag className="w-4 h-4 text-[#f97316]" />
                      <span className="font-medium">{rec.category}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}