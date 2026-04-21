import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import {
  ChevronLeft, ScanLine, Smartphone, Check, Loader2, CheckCircle2,
  Wifi, Battery, Lightbulb, Footprints, Sparkles, Pause, Play, Square,
} from "lucide-react";

type Stage = "requirements" | "guide" | "scanning" | "done";

export function BusinessLidarScan() {
  const navigate = useNavigate();
  const [stage, setStage] = useState<Stage>("requirements");
  const [consents, setConsents] = useState({ camera: false, lidar: false, storage: false });
  const allConsented = consents.camera && consents.lidar && consents.storage;
  const [pct, setPct] = useState(0);
  const [paused, setPaused] = useState(false);
  const [roomsFound, setRoomsFound] = useState(0);
  const [areaScanned, setAreaScanned] = useState(0);

  useEffect(() => {
    if (stage !== "scanning" || paused || pct >= 100) return;
    const t = setInterval(() => {
      setPct((p) => {
        const next = Math.min(100, p + 1.5);
        setRoomsFound(Math.floor((next / 100) * 18));
        setAreaScanned(Math.round((next / 100) * 2450));
        if (next >= 100) setTimeout(() => setStage("done"), 500);
        return next;
      });
    }, 150);
    return () => clearInterval(t);
  }, [stage, paused, pct]);

  const handleBack = () => {
    if (stage === "requirements") navigate("/business/add-space");
    else if (stage === "guide") setStage("requirements");
    else if (stage === "scanning") {
      if (confirm("Cancel scan? Progress will be lost.")) {
        setStage("guide");
        setPct(0);
      }
    } else navigate("/analytics");
  };

  const toggleConsent = (k: keyof typeof consents) =>
    setConsents({ ...consents, [k]: !consents[k] });

  return (
    <div className="flex flex-col h-full bg-[#f8fafc]">
      {/* Header */}
      <div className="shrink-0 px-5 pt-14 pb-3 bg-white z-30 border-b border-[#e2e8f0]">
        <button onClick={handleBack} className="mb-2 p-1 -ml-1">
          <ChevronLeft className="w-5 h-5 text-[#64748b]" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-gradient-to-br from-[#6366f1] to-[#4f46e5] rounded-lg flex items-center justify-center">
            <ScanLine className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold text-[#1e293b]">LiDAR scan</h1>
            <p className="text-[11px] text-[#64748b]">
              {stage === "requirements" && "Check your iPhone is ready"}
              {stage === "guide" && "How the walkthrough works"}
              {stage === "scanning" && "Walk through the space"}
              {stage === "done" && "Your scan is complete"}
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pt-4 pb-24">
        {/* ===== REQUIREMENTS ===== */}
        {stage === "requirements" && (
          <div className="space-y-4">
            <div className="bg-gradient-to-br from-[#eef2ff] to-[#e0e7ff] rounded-2xl p-4 border border-[#c7d2fe]">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-gradient-to-br from-[#6366f1] to-[#4f46e5] rounded-2xl flex items-center justify-center">
                  <Smartphone className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#1e293b]">iPhone Pro detected</p>
                  <p className="text-[11px] text-[#4338ca]">iPhone 15 Pro · LiDAR ready</p>
                </div>
              </div>
              <p className="text-[11px] text-[#475569] leading-snug">
                We'll use your iPhone's LiDAR sensor to build a 2D floor map as you walk through each area.
              </p>
            </div>

            <div>
              <p className="text-[11px] font-bold text-[#334155] uppercase tracking-wider mb-2">
                Before you start
              </p>
              <div className="bg-white rounded-2xl border border-[#e2e8f0] overflow-hidden">
                {[
                  { icon: Battery, label: "Battery above 30%", detail: "Scanning uses more power", ok: true },
                  { icon: Wifi, label: "Stable Wi-Fi or cellular", detail: "Uploads happen in real-time", ok: true },
                  { icon: Lightbulb, label: "Good lighting", detail: "LiDAR works best with visibility", ok: true },
                  { icon: Footprints, label: "Clear walking paths", detail: "Move obstacles if possible", ok: true },
                ].map((row, i) => {
                  const Icon = row.icon;
                  return (
                    <div
                      key={i}
                      className={`flex items-center gap-3 px-4 py-3 ${i > 0 ? "border-t border-[#f1f5f9]" : ""}`}
                    >
                      <div className="w-8 h-8 bg-[#f0fdfa] rounded-lg flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4 text-[#0d9488]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-[#1e293b]">{row.label}</p>
                        <p className="text-[10px] text-[#64748b]">{row.detail}</p>
                      </div>
                      {row.ok && <Check className="w-4 h-4 text-[#14b8a6] shrink-0" />}
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold text-[#334155] uppercase tracking-wider mb-2">
                Permissions
              </p>
              <div className="bg-white rounded-2xl border border-[#e2e8f0] overflow-hidden">
                {[
                  { key: "camera" as const, label: "Camera access", detail: "Align with room features" },
                  { key: "lidar" as const, label: "LiDAR sensor", detail: "Measure walls and depth" },
                  { key: "storage" as const, label: "Save scan data", detail: "Upload to your workspace" },
                ].map((p, i) => (
                  <label
                    key={p.key}
                    className={`flex items-center gap-3 px-4 py-3 cursor-pointer ${
                      i > 0 ? "border-t border-[#f1f5f9]" : ""
                    }`}
                  >
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-[#1e293b]">{p.label}</p>
                      <p className="text-[10px] text-[#64748b]">{p.detail}</p>
                    </div>
                    <div
                      onClick={() => toggleConsent(p.key)}
                      className={`w-10 h-6 rounded-full relative transition-colors ${
                        consents[p.key] ? "bg-[#6366f1]" : "bg-[#e2e8f0]"
                      }`}
                    >
                      <div
                        className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-all ${
                          consents[p.key] ? "left-[18px]" : "left-0.5"
                        }`}
                      />
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ===== GUIDE ===== */}
        {stage === "guide" && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-[#e2e8f0] p-4">
              <p className="text-[11px] font-bold text-[#334155] uppercase tracking-wider mb-3">
                How to walk
              </p>
              {[
                { n: 1, title: "Start at the entrance", detail: "Hold your phone upright, camera facing forward." },
                { n: 2, title: "Walk at a steady pace", detail: "About the speed of a casual stroll." },
                { n: 3, title: "Pan gently side to side", detail: "Let LiDAR see both walls of each corridor." },
                { n: 4, title: "Enter every room", detail: "Even small ones — rooms you skip won't be mapped." },
              ].map((s, i) => (
                <div
                  key={i}
                  className={`flex gap-3 py-2.5 ${i < 3 ? "border-b border-[#f1f5f9]" : ""}`}
                >
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#6366f1] to-[#4f46e5] text-white flex items-center justify-center text-xs font-bold shrink-0">
                    {s.n}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#1e293b]">{s.title}</p>
                    <p className="text-[11px] text-[#64748b] mt-0.5">{s.detail}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-[#fef3c7] border border-[#fde68a] rounded-xl p-3 flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-[#b45309] mt-0.5 shrink-0" />
              <p className="text-[11px] text-[#92400e] leading-snug">
                Tip: scan one floor per session. You can add more floors later from the dashboard.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-[#e2e8f0] p-4">
              <p className="text-[11px] font-bold text-[#334155] uppercase tracking-wider mb-2">
                What gets captured
              </p>
              <div className="grid grid-cols-2 gap-2">
                {["Walls & corridors", "Doors & openings", "Room boundaries", "Elevators & stairs"].map((x, i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#0d9488]" />
                    <span className="text-[11px] text-[#475569]">{x}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ===== SCANNING ===== */}
        {stage === "scanning" && (
          <div className="space-y-4">
            {/* LiDAR viewport mock */}
            <div className="relative bg-gradient-to-br from-[#0f172a] to-[#1e293b] rounded-2xl h-48 overflow-hidden border-2 border-[#6366f1]">
              {/* Scanning grid */}
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 300 180">
                <defs>
                  <pattern id="scan-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(99,102,241,0.2)" strokeWidth="0.5" />
                  </pattern>
                  <linearGradient id="sweep" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity="0" />
                    <stop offset="50%" stopColor="#a5b4fc" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <rect width="300" height="180" fill="url(#scan-grid)" />
                {/* Detected walls — progressively reveal */}
                <g stroke="#a5b4fc" strokeWidth="1.5" fill="none" opacity={Math.min(1, pct / 40)}>
                  <rect x="40" y="30" width="80" height="50" rx="2" />
                </g>
                <g stroke="#a5b4fc" strokeWidth="1.5" fill="none" opacity={Math.min(1, Math.max(0, (pct - 30) / 30))}>
                  <rect x="130" y="30" width="60" height="50" rx="2" />
                </g>
                <g stroke="#a5b4fc" strokeWidth="1.5" fill="none" opacity={Math.min(1, Math.max(0, (pct - 55) / 30))}>
                  <rect x="40" y="90" width="100" height="60" rx="2" />
                </g>
                <g stroke="#a5b4fc" strokeWidth="1.5" fill="none" opacity={Math.min(1, Math.max(0, (pct - 75) / 25))}>
                  <rect x="200" y="30" width="60" height="120" rx="2" />
                </g>
                {/* Scanning sweep */}
                {!paused && pct < 100 && (
                  <rect x={((pct * 3) % 320) - 20} y="0" width="60" height="180" fill="url(#sweep)">
                    <animate attributeName="x" from="-60" to="340" dur="2s" repeatCount="indefinite" />
                  </rect>
                )}
              </svg>
              <div className="absolute top-3 left-3 flex items-center gap-1.5">
                <div className={`w-2 h-2 rounded-full ${paused ? "bg-[#f59e0b]" : "bg-[#14b8a6] animate-pulse"}`} />
                <span className="text-[10px] font-bold text-white uppercase tracking-wider">
                  {paused ? "Paused" : "Scanning"}
                </span>
              </div>
              <div className="absolute bottom-3 right-3 text-right">
                <p className="text-2xl font-bold text-white tabular-nums">{Math.round(pct)}%</p>
                <p className="text-[10px] text-white/70">Floor 1</p>
              </div>
            </div>

            {/* Live counters */}
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-white rounded-xl border border-[#e2e8f0] p-3">
                <p className="text-[9px] uppercase tracking-wider text-[#94a3b8] font-semibold">Rooms detected</p>
                <p className="text-xl font-bold text-[#1e293b] mt-0.5 tabular-nums">{roomsFound}</p>
              </div>
              <div className="bg-white rounded-xl border border-[#e2e8f0] p-3">
                <p className="text-[9px] uppercase tracking-wider text-[#94a3b8] font-semibold">Area scanned</p>
                <p className="text-xl font-bold text-[#1e293b] mt-0.5 tabular-nums">
                  {areaScanned.toLocaleString()} ft²
                </p>
              </div>
            </div>

            {/* Live instruction */}
            <div className="bg-white rounded-2xl border border-[#e2e8f0] p-3 flex items-center gap-2.5">
              <div className="w-8 h-8 bg-[#eef2ff] rounded-lg flex items-center justify-center shrink-0">
                <Footprints className="w-4 h-4 text-[#4f46e5]" />
              </div>
              <p className="text-xs text-[#334155]">
                {pct < 30 && "Walk slowly through the main corridor"}
                {pct >= 30 && pct < 60 && "Pan left and right — capture both walls"}
                {pct >= 60 && pct < 85 && "Head into the rooms on your left"}
                {pct >= 85 && "Almost done — walk back toward the entrance"}
              </p>
            </div>

            {/* Controls */}
            <div className="flex gap-2">
              <button
                onClick={() => setPaused(!paused)}
                className="flex-1 py-3 bg-white border border-[#e2e8f0] rounded-xl text-xs font-bold text-[#334155] flex items-center justify-center gap-1.5"
              >
                {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                {paused ? "Resume" : "Pause"}
              </button>
              <button
                onClick={() => setStage("done")}
                className="flex-1 py-3 bg-[#fee2e2] text-[#b91c1c] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Square className="w-3.5 h-3.5" />
                Finish scan
              </button>
            </div>
          </div>
        )}

        {/* ===== DONE ===== */}
        {stage === "done" && (
          <div className="flex flex-col items-center text-center pt-8">
            <div className="w-20 h-20 bg-gradient-to-br from-[#6366f1] to-[#4f46e5] rounded-full flex items-center justify-center mb-4 shadow-lg shadow-indigo-500/30">
              <Check className="w-10 h-10 text-white" strokeWidth={3} />
            </div>
            <h2 className="text-lg font-bold text-[#1e293b] mb-1">Scan complete</h2>
            <p className="text-xs text-[#64748b] mb-5">
              Processed {roomsFound || 18} rooms · {(areaScanned || 2450).toLocaleString()} ft²
            </p>
            <div className="w-full bg-white rounded-2xl border border-[#e2e8f0] p-4 text-left">
              <p className="text-[11px] font-bold text-[#334155] uppercase tracking-wider mb-2">
                Before you publish
              </p>
              <ul className="space-y-2">
                {[
                  "Name rooms in the editor",
                  "Tag entry points and elevators",
                  "Mark accessible routes",
                ].map((x, i) => (
                  <li key={i} className="flex items-center gap-2 text-[11px] text-[#475569]">
                    <Check className="w-3.5 h-3.5 text-[#0d9488]" />
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Footer CTA */}
      {stage !== "scanning" && (
        <div className="shrink-0 bg-white border-t border-[#e2e8f0] px-5 py-3">
          <button
            onClick={() => {
              if (stage === "requirements") setStage("guide");
              else if (stage === "guide") setStage("scanning");
              else navigate("/analytics");
            }}
            disabled={stage === "requirements" && !allConsented}
            className={`w-full py-3 rounded-xl text-sm font-bold transition-all ${
              stage === "requirements" && !allConsented
                ? "bg-[#e2e8f0] text-[#94a3b8]"
                : "bg-gradient-to-r from-[#6366f1] to-[#4f46e5] text-white shadow-md shadow-indigo-500/25 active:scale-[0.99]"
            }`}
          >
            {stage === "requirements" && (allConsented ? "Continue" : "Grant all permissions")}
            {stage === "guide" && "Start scanning"}
            {stage === "done" && "Open editor"}
          </button>
        </div>
      )}
    </div>
  );
}
