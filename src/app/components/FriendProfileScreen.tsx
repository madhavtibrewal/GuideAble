import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft, Navigation, Star, MapPin, Clock, Shield, MessageCircle, Share2, MoreVertical, Ban } from "lucide-react";

export function FriendProfileScreen() {
  const navigate = useNavigate();
  const { friendId } = useParams();
  const [isStarred, setIsStarred] = useState(friendId === "1");
  const [showBlockConfirm, setShowBlockConfirm] = useState(false);
  const [showLocationSharing, setShowLocationSharing] = useState(false);
  const [sharingDuration, setSharingDuration] = useState<string | null>(null);

  // Mock friend data - in real app would fetch based on friendId
  const friend = {
    id: friendId || "1",
    name: "James Park",
    username: "@jamespark",
    avatar: "JP",
    location: "Columbia Library - Floor 3",
    floor: 3,
    status: "available",
    lastSeen: "Now",
    mutualFriends: 12,
    bio: "Computer Science major. Coffee enthusiast. Always in the library.",
  };

  const meetingHistory = [
    { location: "Student Center Cafe", date: "Yesterday", time: "2:30 PM" },
    { location: "Library Floor 2", date: "3 days ago", time: "4:15 PM" },
    { location: "Science Building", date: "1 week ago", time: "11:00 AM" },
  ];

  const suggestedMeetPoints = [
    { name: "Student Center", distance: "Midpoint", walkTime: "3 min" },
    { name: "Library Entrance", distance: "Closer to you", walkTime: "2 min" },
  ];

  const handleNavigateToFriend = () => {
    navigate(`/navigate?friend=${friend.id}`);
  };

  const handleBlock = () => {
    // Block logic here
    setShowBlockConfirm(false);
    navigate("/friends");
  };

  const handleShareLocation = (duration: string) => {
    setSharingDuration(duration);
    setShowLocationSharing(false);
    // Share location logic here
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Fixed Header */}
      <div className="shrink-0 px-5 pt-14 pb-3 bg-gradient-to-br from-gray-900 to-gray-700 text-white z-30">
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate("/friends")}
            className="p-2 hover:bg-white/10 rounded-lg -ml-2"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button className="p-2 hover:bg-white/10 rounded-lg">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-2">
        {/* Profile Hero */}
        <div className="px-5 pt-4 pb-4 bg-gradient-to-br from-gray-900 to-gray-700 text-white">
          {/* Profile Info */}
          <div className="flex items-center gap-4 mb-4">
            <div className="relative">
              <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-2xl font-bold border-2 border-white/30">
                {friend.avatar}
              </div>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-white" />
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold mb-1">{friend.name}</h1>
              <p className="text-sm text-gray-300">{friend.username}</p>
              <p className="text-xs text-gray-400 mt-1">{friend.mutualFriends} mutual friends</p>
            </div>
          </div>

          {/* Bio */}
          {friend.bio && (
            <p className="text-sm text-gray-300 mb-4">{friend.bio}</p>
          )}

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleNavigateToFriend}
              className="bg-green-500 text-white rounded-xl py-3 flex items-center justify-center gap-2 hover:bg-green-600 active:scale-[0.98] transition-all font-medium"
            >
              <Navigation className="w-4 h-4" />
              Navigate to Friend
            </button>
            <button
              onClick={() => setIsStarred(!isStarred)}
              className={`rounded-xl py-3 flex items-center justify-center gap-2 transition-all active:scale-[0.98] font-medium ${
                isStarred
                  ? "bg-yellow-400 text-black"
                  : "bg-white/20 backdrop-blur-sm text-white hover:bg-white/30"
              }`}
            >
              <Star className={`w-4 h-4 ${isStarred ? "fill-black" : ""}`} />
              {isStarred ? "Starred" : "Star Friend"}
            </button>
          </div>
        </div>

        {/* Current Location */}
        <div className="px-5 py-4 border-b border-gray-200">
          <h3 className="font-bold text-sm mb-3">Current Location</h3>
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                <MapPin className="w-5 h-5 text-black" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm mb-1">{friend.location}</p>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Clock className="w-3 h-3" />
                  <span>{friend.lastSeen}</span>
                  <span className="w-1 h-1 rounded-full bg-gray-300" />
                  <span>~5 min walk</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Suggested Meeting Points */}
        <div className="px-5 py-4 border-b border-gray-200">
          <h3 className="font-bold text-sm mb-3">Suggested Meeting Points</h3>
          <div className="space-y-2">
            {suggestedMeetPoints.map((point, index) => (
              <button
                key={index}
                onClick={() => navigate(`/map?dest=${point.name}`)}
                className="w-full bg-white border border-gray-200 rounded-xl p-4 hover:border-black hover:shadow-lg transition-all text-left"
              >
                <div className="flex items-center justify-between mb-1">
                  <p className="font-medium text-sm">{point.name}</p>
                  <span className="text-xs text-gray-600">{point.walkTime}</span>
                </div>
                <p className="text-xs text-gray-500">{point.distance}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Meeting History */}
        <div className="px-5 py-4 border-b border-gray-200">
          <h3 className="font-bold text-sm mb-3">Meeting History</h3>
          <div className="space-y-2">
            {meetingHistory.map((meeting, index) => (
              <div
                key={index}
                className="bg-gray-50 border border-gray-200 rounded-xl p-3"
              >
                <p className="font-medium text-sm mb-1">{meeting.location}</p>
                <p className="text-xs text-gray-500">
                  {meeting.date} at {meeting.time}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Location Sharing Settings */}
        <div className="px-5 py-4 border-b border-gray-200">
          <h3 className="font-bold text-sm mb-3">Location Sharing</h3>
          <button
            onClick={() => setShowLocationSharing(true)}
            className="w-full bg-white border border-gray-200 rounded-xl p-4 hover:border-black transition-all flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-gray-700" />
              <div className="text-left">
                <p className="font-medium text-sm">Share Your Location</p>
                <p className="text-xs text-gray-500">
                  {sharingDuration || "Set temporary sharing duration"}
                </p>
              </div>
            </div>
            <div className={`text-xs font-medium ${sharingDuration ? "text-green-600" : "text-gray-400"}`}>
              {sharingDuration ? "Active" : "Off"}
            </div>
          </button>
        </div>

        {/* More Actions */}
        <div className="px-5 py-4">
          <h3 className="font-bold text-sm mb-3">More Actions</h3>
          <div className="space-y-2">
            <button className="w-full bg-white border border-gray-200 rounded-xl p-4 hover:border-black transition-all flex items-center gap-3">
              <MessageCircle className="w-5 h-5 text-gray-700" />
              <span className="text-sm font-medium">Send Message</span>
            </button>
            <button className="w-full bg-white border border-gray-200 rounded-xl p-4 hover:border-black transition-all flex items-center gap-3">
              <Share2 className="w-5 h-5 text-gray-700" />
              <span className="text-sm font-medium">Share Profile</span>
            </button>
            <button
              onClick={() => setShowBlockConfirm(true)}
              className="w-full bg-white border border-red-200 rounded-xl p-4 hover:border-red-500 hover:bg-red-50 transition-all flex items-center gap-3"
            >
              <Ban className="w-5 h-5 text-red-600" />
              <span className="text-sm font-medium text-red-600">Block Account</span>
            </button>
          </div>
        </div>
      </div>

      {/* Block Confirmation Modal */}
      {showBlockConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-5">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
            <h3 className="font-bold text-lg mb-2">Block {friend.name}?</h3>
            <p className="text-sm text-gray-600 mb-6">
              They won't be able to see your location or send you navigation requests. You can unblock them anytime from settings.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowBlockConfirm(false)}
                className="flex-1 py-3 border-2 border-gray-300 rounded-xl text-sm font-medium hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleBlock}
                className="flex-1 py-3 bg-red-600 text-white rounded-xl text-sm font-medium hover:bg-red-700"
              >
                Block
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Location Sharing Modal */}
      {showLocationSharing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-5">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
            <h3 className="font-bold text-lg mb-2">Share Location</h3>
            <p className="text-sm text-gray-600 mb-4">
              Choose how long to share your location with {friend.name}
            </p>
            <div className="space-y-2 mb-4">
              {["1 hour", "4 hours", "All day", "Until I turn it off"].map((duration) => (
                <button
                  key={duration}
                  onClick={() => handleShareLocation(duration)}
                  className="w-full py-3 border border-gray-200 rounded-xl text-sm font-medium hover:border-black hover:bg-gray-50 transition-all"
                >
                  {duration}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowLocationSharing(false)}
              className="w-full py-3 border-2 border-gray-300 rounded-xl text-sm font-medium hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}