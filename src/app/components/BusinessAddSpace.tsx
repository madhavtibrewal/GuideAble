import { useNavigate } from "react-router";
import {
  ChevronLeft, FileUp, ScanLine, Check, Smartphone, Building2,
  Layers, Sparkles, Clock, ShieldCheck,
} from "lucide-react";

export function BusinessAddSpace() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col h-full bg-[#f8fafc]">
      {/* Header */}
      <div className="shrink-0 px-5 pt-14 pb-3 bg-white z-30 border-b border-[#e2e8f0]">
        <button onClick={() => navigate("/analytics")} className="mb-2 p-1 -ml-1">
          <ChevronLeft className="w-5 h-5 text-[#64748b]" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-[#14b8a6] to-[#0d9488] rounded-lg flex items-center justify-center">
            <Building2 className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-[#1e293b]">Add a new space</h1>
            <p className="text-[11px] text-[#64748b]">Bring your location onto Guidable</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pt-4 pb-6">
        <p className="text-xs text-[#475569] mb-4">
          Choose how you'd like to build your 2D map. Either works — pick whichever matches what you already have.
        </p>

        {/* Option 1 — Upload blueprint */}
        <button
          onClick={() => navigate("/business/upload")}
          className="w-full text-left bg-white rounded-[20px] border-2 border-[#14b8a6] p-4 mb-3 shadow-md shadow-teal-500/10 active:scale-[0.99] transition-all"
        >
          <div className="flex items-start justify-between mb-2">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 bg-gradient-to-br from-[#14b8a6] to-[#0d9488] rounded-xl flex items-center justify-center">
                <FileUp className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#1e293b]">Upload a blueprint</h3>
                <p className="text-[11px] text-[#64748b]">PDF · DWG · DXF · PNG · JPG</p>
              </div>
            </div>
            <span className="text-[9px] px-2 py-0.5 bg-[#0d9488] text-white rounded-full font-bold">
              Recommended
            </span>
          </div>
          <ul className="space-y-1 mt-3">
            {[
              { icon: Layers, text: "Multi-floor plans supported" },
              { icon: Sparkles, text: "Rooms & doors auto-detected in ~2 min" },
              { icon: ShieldCheck, text: "Best accuracy for existing buildings" },
            ].map((row, i) => {
              const Icon = row.icon;
              return (
                <li key={i} className="flex items-center gap-2 text-[11px] text-[#475569]">
                  <Icon className="w-3 h-3 text-[#0d9488] shrink-0" />
                  <span>{row.text}</span>
                </li>
              );
            })}
          </ul>
        </button>

        {/* Option 2 — LiDAR scan */}
        <button
          onClick={() => navigate("/business/scan")}
          className="w-full text-left bg-white rounded-[20px] border-2 border-[#e2e8f0] p-4 active:scale-[0.99] transition-all hover:border-[#6366f1]"
        >
          <div className="flex items-start justify-between mb-2">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 bg-gradient-to-br from-[#6366f1] to-[#4f46e5] rounded-xl flex items-center justify-center">
                <ScanLine className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#1e293b]">Scan with iPhone LiDAR</h3>
                <p className="text-[11px] text-[#64748b]">Walk through · 5–15 min</p>
              </div>
            </div>
            <span className="text-[9px] px-2 py-0.5 bg-[#f1f5f9] text-[#475569] rounded-full font-bold">
              No plans needed
            </span>
          </div>
          <ul className="space-y-1 mt-3">
            {[
              { icon: Smartphone, text: "Requires iPhone 12 Pro or newer" },
              { icon: Clock, text: "Real-time 2D map generation as you walk" },
              { icon: ShieldCheck, text: "Great when blueprints aren't available" },
            ].map((row, i) => {
              const Icon = row.icon;
              return (
                <li key={i} className="flex items-center gap-2 text-[11px] text-[#475569]">
                  <Icon className="w-3 h-3 text-[#4f46e5] shrink-0" />
                  <span>{row.text}</span>
                </li>
              );
            })}
          </ul>
        </button>

        {/* Support note */}
        <div className="mt-5 p-3 bg-white rounded-xl border border-[#e2e8f0] flex items-start gap-2">
          <Check className="w-4 h-4 text-[#0d9488] mt-0.5 shrink-0" />
          <p className="text-[11px] text-[#475569] leading-snug">
            Both methods produce an editable 2D map. You can add rooms, set accessibility and adjust walking paths
            before publishing.
          </p>
        </div>
      </div>
    </div>
  );
}
