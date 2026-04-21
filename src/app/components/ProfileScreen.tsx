import { useState } from "react";
import { User, MapPin, Settings, Bell, HelpCircle, LogOut, ChevronRight, ChevronDown, Edit, Trash2, Plus, Globe, Gauge } from "lucide-react";
import { BottomNav } from "./BottomNav";
import { ImageWithFallback } from "./figma/ImageWithFallback";

export function ProfileScreen() {
  const [accessibilityExpanded, setAccessibilityExpanded] = useState(true);
  const [notificationsExpanded, setNotificationsExpanded] = useState(false);
  const [savedPlacesExpanded, setSavedPlacesExpanded] = useState(false);
  const [elevatorRoutes, setElevatorRoutes] = useState(true);
  const [voiceGuidance, setVoiceGuidance] = useState(false);
  const [stepTolerance, setStepTolerance] = useState("Medium");
  const [proximityAlerts, setProximityAlerts] = useState(true);
  const [campusEvents, setCampusEvents] = useState(false);
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);
  const [showStepPicker, setShowStepPicker] = useState(false);

  const savedPlaces = [
    { id: 1, name: "My Office", location: "Building A - Room 304" },
    { id: 2, name: "Favorite Study Spot", location: "Library - Floor 3" },
  ];

  const handleSignOut = () => {
    setShowSignOutConfirm(false);
    // Sign out logic here
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Fixed Header */}
      <div className="shrink-0 px-5 pt-14 pb-3 bg-white z-30 border-b border-[#e2e8f0]">
        <h1 className="text-xl font-bold">Profile</h1>
      </div>

      <div className="flex-1 overflow-y-auto pb-2">
        {/* Profile Card */}
        <div className="px-5 pt-4">
          <div className="bg-gradient-to-br from-gray-900 to-gray-700 rounded-2xl p-5 text-white mb-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="relative">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1611034540516-665df2bbdfd9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBoZWFkc2hvdCUyMHBsYWNlaG9sZGVyJTIwYXZhdGFyfGVufDF8fHx8MTc3NTQxNzY5M3ww&ixlib=rb-4.1.0&q=80&w=200"
                  alt="Raul"
                  className="w-16 h-16 rounded-full object-cover border-2 border-white/30"
                />
                <button className="absolute bottom-0 right-0 w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-lg">
                  <Edit className="w-3 h-3 text-black" />
                </button>
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-bold">Raul</h2>
                <p className="text-xs text-gray-300">raul@university.edu</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3">
                <MapPin className="w-4 h-4 mb-1" />
                <p className="text-lg font-bold">12</p>
                <p className="text-[10px] text-gray-300">Places Saved</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3">
                <Settings className="w-4 h-4 mb-1" />
                <p className="text-lg font-bold">48</p>
                <p className="text-[10px] text-gray-300">Routes Taken</p>
              </div>
            </div>
          </div>
        </div>

        {/* Accessibility Section */}
        <div className="px-5 mb-4">
          <button
            onClick={() => setAccessibilityExpanded(!accessibilityExpanded)}
            className="w-full flex items-center justify-between mb-3"
          >
            <h3 className="font-bold text-sm">Accessibility</h3>
            {accessibilityExpanded ? (
              <ChevronDown className="w-4 h-4 text-gray-600" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-600" />
            )}
          </button>
          
          {accessibilityExpanded && (
            <div className="space-y-3">
              {/* Elevator Routes Toggle */}
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="text-xl">♿</div>
                    <div>
                      <p className="text-sm font-medium">Elevator Routes</p>
                      <p className="text-xs text-gray-500">Prioritize elevators over stairs</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setElevatorRoutes(!elevatorRoutes)}
                    className={`w-12 h-6 rounded-full transition-colors relative ${
                      elevatorRoutes ? "bg-black" : "bg-gray-300"
                    }`}
                  >
                    <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                      elevatorRoutes ? "translate-x-6" : "translate-x-0.5"
                    }`} />
                  </button>
                </div>
              </div>

              {/* Voice Guidance Toggle */}
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="text-xl">🔊</div>
                    <div>
                      <p className="text-sm font-medium">Voice Guidance</p>
                      <p className="text-xs text-gray-500">Spoken turn-by-turn directions</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setVoiceGuidance(!voiceGuidance)}
                    className={`w-12 h-6 rounded-full transition-colors relative ${
                      voiceGuidance ? "bg-black" : "bg-gray-300"
                    }`}
                  >
                    <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                      voiceGuidance ? "translate-x-6" : "translate-x-0.5"
                    }`} />
                  </button>
                </div>
              </div>

              {/* Step Tolerance Picker */}
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3 flex-1">
                    <Gauge className="w-5 h-5 text-gray-700" />
                    <div>
                      <p className="text-sm font-medium">Step Tolerance</p>
                      <p className="text-xs text-gray-500">Walking pace preference</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowStepPicker(!showStepPicker)}
                    className="text-sm font-medium text-black flex items-center gap-1"
                  >
                    {stepTolerance}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                {showStepPicker && (
                  <div className="mt-3 pt-3 border-t border-gray-200 space-y-2">
                    {["Low", "Medium", "High"].map((level) => (
                      <button
                        key={level}
                        onClick={() => {
                          setStepTolerance(level);
                          setShowStepPicker(false);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                          stepTolerance === level
                            ? "bg-black text-white"
                            : "bg-gray-100 hover:bg-gray-200"
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Notifications Section */}
        <div className="px-5 mb-4">
          <button
            onClick={() => setNotificationsExpanded(!notificationsExpanded)}
            className="w-full flex items-center justify-between mb-3"
          >
            <h3 className="font-bold text-sm">Notifications</h3>
            {notificationsExpanded ? (
              <ChevronDown className="w-4 h-4 text-gray-600" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-600" />
            )}
          </button>
          
          {notificationsExpanded && (
            <div className="space-y-3">
              {/* Proximity Alerts */}
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <Bell className="w-5 h-5 text-gray-700" />
                    <div>
                      <p className="text-sm font-medium">Proximity Alerts</p>
                      <p className="text-xs text-gray-500">Notify when approaching destination</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setProximityAlerts(!proximityAlerts)}
                    className={`w-12 h-6 rounded-full transition-colors relative ${
                      proximityAlerts ? "bg-black" : "bg-gray-300"
                    }`}
                  >
                    <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                      proximityAlerts ? "translate-x-6" : "translate-x-0.5"
                    }`} />
                  </button>
                </div>
              </div>

              {/* Campus Events */}
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <Bell className="w-5 h-5 text-gray-700" />
                    <div>
                      <p className="text-sm font-medium">Campus Events</p>
                      <p className="text-xs text-gray-500">Updates about nearby events</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setCampusEvents(!campusEvents)}
                    className={`w-12 h-6 rounded-full transition-colors relative ${
                      campusEvents ? "bg-black" : "bg-gray-300"
                    }`}
                  >
                    <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                      campusEvents ? "translate-x-6" : "translate-x-0.5"
                    }`} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Saved Places Section */}
        <div className="px-5 mb-4">
          <button
            onClick={() => setSavedPlacesExpanded(!savedPlacesExpanded)}
            className="w-full flex items-center justify-between mb-3"
          >
            <h3 className="font-bold text-sm">Saved Places</h3>
            {savedPlacesExpanded ? (
              <ChevronDown className="w-4 h-4 text-gray-600" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-600" />
            )}
          </button>
          
          {savedPlacesExpanded && (
            <div className="space-y-3">
              {savedPlaces.map((place) => (
                <div key={place.id} className="bg-white border border-gray-200 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-gray-700 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{place.name}</p>
                      <p className="text-xs text-gray-500">{place.location}</p>
                    </div>
                    <div className="flex gap-1">
                      <button className="p-1.5 hover:bg-gray-100 rounded-lg">
                        <Edit className="w-4 h-4 text-gray-600" />
                      </button>
                      <button className="p-1.5 hover:bg-red-50 rounded-lg">
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              
              {/* Add New Button */}
              <button className="w-full border-2 border-dashed border-gray-300 rounded-xl p-4 flex items-center justify-center gap-2 hover:border-black hover:bg-gray-50 transition-all">
                <Plus className="w-5 h-5 text-gray-600" />
                <span className="text-sm font-medium text-gray-600">Add New Saved Place</span>
              </button>
            </div>
          )}
        </div>

        {/* Additional Settings */}
        <div className="px-5 mb-4">
          <h3 className="font-bold text-sm mb-3">Other Settings</h3>
          <div className="space-y-2">
            <button className="w-full bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3 hover:border-black transition-all text-left">
              <Globe className="w-5 h-5 text-gray-700" />
              <div className="flex-1">
                <p className="text-sm font-medium">Language & Units</p>
                <p className="text-xs text-gray-500">English, Feet</p>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>

            <button className="w-full bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3 hover:border-black transition-all text-left">
              <HelpCircle className="w-5 h-5 text-gray-700" />
              <span className="flex-1 text-sm font-medium">Help & Support</span>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </div>

        {/* Sign Out */}
        <div className="px-5 mb-6">
          <button 
            onClick={() => setShowSignOutConfirm(true)}
            className="w-full border-2 border-red-200 text-red-600 rounded-xl p-4 flex items-center justify-center gap-2 hover:bg-red-50 transition-all text-sm font-medium"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* App Version */}
        <div className="px-5 mb-4 text-center">
          <p className="text-xs text-gray-400">GuideAble v1.0.0</p>
        </div>
      </div>

      {/* Sign Out Confirmation Modal */}
      {showSignOutConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-5">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
            <h3 className="font-bold text-lg mb-2">Sign Out?</h3>
            <p className="text-sm text-gray-600 mb-6">Your preferences will remain saved and you can sign back in anytime.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowSignOutConfirm(false)}
                className="flex-1 py-3 border-2 border-gray-300 rounded-xl text-sm font-medium hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSignOut}
                className="flex-1 py-3 bg-red-600 text-white rounded-xl text-sm font-medium hover:bg-red-700"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}