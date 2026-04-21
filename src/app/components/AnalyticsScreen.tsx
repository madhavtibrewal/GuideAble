import { useState } from "react";
import { useNavigate } from "react-router";
import {
  TrendingUp, TrendingDown, Users, Clock, DollarSign, MapPin,
  Accessibility, Search, Navigation, QrCode, UserPlus, ChevronDown,
  Sparkles, ArrowUpRight, Plus, Building2,
} from "lucide-react";
import { BottomNav } from "./BottomNav";

type Range = "7d" | "30d" | "90d";

const rangeData: Record<Range, {
  totalVisits: string;
  visitDelta: string;
  hoursSaved: string;
  dollarsSaved: string;
  avgTime: string;
  avgDelta: string;
  uniqueVisitors: string;
  returning: string;
  avgDuration: string;
}> = {
  "7d": {
    totalVisits: "3,214", visitDelta: "+9%",
    hoursSaved: "38h", dollarsSaved: "$1,140",
    avgTime: "2m 08s", avgDelta: "-6s",
    uniqueVisitors: "1,842", returning: "41%", avgDuration: "23 min",
  },
  "30d": {
    totalVisits: "12,487", visitDelta: "+18%",
    hoursSaved: "142h", dollarsSaved: "$4,260",
    avgTime: "2m 14s", avgDelta: "-12s",
    uniqueVisitors: "6,914", returning: "38%", avgDuration: "26 min",
  },
  "90d": {
    totalVisits: "38,901", visitDelta: "+24%",
    hoursSaved: "456h", dollarsSaved: "$13,680",
    avgTime: "2m 21s", avgDelta: "-18s",
    uniqueVisitors: "19,203", returning: "44%", avgDuration: "28 min",
  },
};

const topPlaces = [
  { id: "room-207", name: "Room 207", visits: 2841, share: 100, tag: "Lecture" },
  { id: "cafe", name: "Café", visits: 2116, share: 74, tag: "Food" },
  { id: "study-1", name: "Study Room A", visits: 1598, share: 56, tag: "Study" },
  { id: "reading", name: "Reading Area", visits: 1124, share: 40, tag: "Quiet" },
  { id: "lab", name: "Computer Lab", visits: 987, share: 35, tag: "Lab" },
  { id: "restroom", name: "Restroom", visits: 842, share: 30, tag: "Facility" },
];

const peakHours = [
  { h: "7a", v: 12 }, { h: "8a", v: 28 }, { h: "9a", v: 62 }, { h: "10a", v: 78 },
  { h: "11a", v: 88 }, { h: "12p", v: 95 }, { h: "1p", v: 72 }, { h: "2p", v: 81 },
  { h: "3p", v: 90 }, { h: "4p", v: 66 }, { h: "5p", v: 41 }, { h: "6p", v: 22 },
];

const featureUsage = [
  { icon: Navigation, name: "In-app navigation", users: 8423, pct: 67, color: "#14b8a6" },
  { icon: Search, name: "Place search", users: 6110, pct: 49, color: "#6366f1" },
  { icon: QrCode, name: "QR scan to locate", users: 3201, pct: 26, color: "#f97316" },
  { icon: Accessibility, name: "Accessible routes", users: 1472, pct: 12, color: "#0d9488" },
  { icon: UserPlus, name: "Friend meet-up", users: 1994, pct: 16, color: "#8b5cf6" },
];

export function AnalyticsScreen() {
  const navigate = useNavigate();
  const [range, setRange] = useState<Range>("30d");
  const [rangeOpen, setRangeOpen] = useState(false);
  const data = rangeData[range];
  const rangeLabel = range === "7d" ? "Last 7 days" : range === "30d" ? "Last 30 days" : "Last 90 days";

  return (
    <div className="flex flex-col h-full bg-[#f8fafc]">
      {/* Header */}
      <div className="shrink-0 px-5 pt-14 pb-3 bg-white z-30 border-b border-[#e2e8f0]">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-[#1e293b]">Analytics</h1>
            <p className="text-[11px] text-[#64748b]">Guidable for Business · Maple Hall</p>
          </div>
          <div className="relative">
            <button
              onClick={() => setRangeOpen((o) => !o)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#f1f5f9] rounded-full text-xs font-semibold text-[#334155] hover:bg-[#e2e8f0]"
            >
              {rangeLabel}
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {rangeOpen && (
              <div className="absolute right-0 top-full mt-1 bg-white rounded-xl shadow-lg border border-[#e2e8f0] overflow-hidden w-36 z-40">
                {(["7d", "30d", "90d"] as Range[]).map((r) => (
                  <button
                    key={r}
                    onClick={() => { setRange(r); setRangeOpen(false); }}
                    className={`w-full px-3 py-2 text-left text-xs hover:bg-[#f8fafc] ${range === r ? "bg-[#f0fdfa] text-[#0d9488] font-bold" : "text-[#475569]"}`}
                  >
                    {r === "7d" ? "Last 7 days" : r === "30d" ? "Last 30 days" : "Last 90 days"}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-4">
        {/* Active space + Add space CTA */}
        <div className="px-5 pt-4">
          <div className="bg-white rounded-2xl border border-[#e2e8f0] p-3 flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-[#14b8a6] to-[#0d9488] rounded-xl flex items-center justify-center shrink-0">
              <Building2 className="w-4.5 h-4.5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-[#1e293b]">Maple Hall</p>
              <p className="text-[10px] text-[#64748b]">3 floors · 47 rooms · Published</p>
            </div>
            <button
              onClick={() => navigate("/business/add-space")}
              className="flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-[#14b8a6] to-[#0d9488] text-white rounded-full text-[11px] font-bold shadow-sm active:scale-[0.97]"
            >
              <Plus className="w-3.5 h-3.5" />
              Add space
            </button>
          </div>
        </div>

        {/* KPI row */}
        <div className="px-5 pt-4 grid grid-cols-2 gap-3">
          <div className="bg-gradient-to-br from-[#14b8a6] to-[#0d9488] rounded-2xl p-3.5 text-white shadow-md shadow-teal-500/20 col-span-2">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-white/75 font-semibold">Total visits</p>
                <p className="text-2xl font-bold mt-1">{data.totalVisits}</p>
              </div>
              <div className="flex items-center gap-1 bg-white/15 rounded-full px-2 py-0.5">
                <TrendingUp className="w-3 h-3" />
                <span className="text-[10px] font-bold">{data.visitDelta}</span>
              </div>
            </div>
            <p className="text-[11px] text-white/80 mt-2">vs. previous period</p>
          </div>

          <div className="bg-white rounded-2xl p-3.5 border border-[#e2e8f0]">
            <div className="flex items-center gap-1.5 mb-1">
              <DollarSign className="w-3.5 h-3.5 text-[#0d9488]" />
              <p className="text-[10px] uppercase tracking-wider text-[#64748b] font-semibold">Staff saved</p>
            </div>
            <p className="text-xl font-bold text-[#1e293b]">{data.hoursSaved}</p>
            <p className="text-[11px] text-[#0d9488] font-bold mt-0.5">≈ {data.dollarsSaved}</p>
          </div>

          <div className="bg-white rounded-2xl p-3.5 border border-[#e2e8f0]">
            <div className="flex items-center gap-1.5 mb-1">
              <Clock className="w-3.5 h-3.5 text-[#6366f1]" />
              <p className="text-[10px] uppercase tracking-wider text-[#64748b] font-semibold">Avg. wayfinding</p>
            </div>
            <p className="text-xl font-bold text-[#1e293b]">{data.avgTime}</p>
            <p className="text-[11px] text-[#0d9488] font-bold mt-0.5 flex items-center gap-1">
              <TrendingDown className="w-3 h-3" />
              {data.avgDelta} faster
            </p>
          </div>
        </div>

        {/* Staff-cost breakdown */}
        <div className="px-5 pt-5">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-bold text-[#1e293b]">How you're saving</h2>
            <span className="text-[10px] text-[#94a3b8]">Estimated</span>
          </div>
          <div className="bg-white rounded-2xl border border-[#e2e8f0] overflow-hidden">
            {[
              { label: "Front-desk directions avoided", value: "1,842", unit: "asks", color: "#14b8a6" },
              { label: "Wayfinding calls deflected", value: "287", unit: "calls", color: "#6366f1" },
              { label: "Shorter average visitor walk", value: "12s", unit: "faster", color: "#f97316" },
            ].map((row, i) => (
              <div key={i} className={`flex items-center justify-between px-4 py-3 ${i > 0 ? "border-t border-[#f1f5f9]" : ""}`}>
                <div className="flex items-center gap-2.5">
                  <div className="w-1.5 h-8 rounded-full" style={{ backgroundColor: row.color }} />
                  <p className="text-xs text-[#475569]">{row.label}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-[#1e293b]">{row.value}</p>
                  <p className="text-[10px] text-[#94a3b8]">{row.unit}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Most visited places */}
        <div className="px-5 pt-5">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-bold text-[#1e293b]">Most visited places</h2>
            <button className="text-[10px] text-[#0d9488] font-bold flex items-center gap-0.5">
              See all <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
          <div className="bg-white rounded-2xl border border-[#e2e8f0] p-3 space-y-2.5">
            {topPlaces.map((p, i) => (
              <div key={p.id} className="flex items-center gap-2.5">
                <span className="w-5 text-[11px] font-bold text-[#94a3b8] tabular-nums">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <MapPin className="w-3 h-3 text-[#64748b] shrink-0" />
                      <p className="text-xs font-semibold text-[#1e293b] truncate">{p.name}</p>
                      <span className="text-[9px] px-1.5 py-0.5 bg-[#f1f5f9] text-[#64748b] rounded-full font-semibold shrink-0">
                        {p.tag}
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-[#334155] tabular-nums shrink-0 ml-2">
                      {p.visits.toLocaleString()}
                    </span>
                  </div>
                  <div className="h-1.5 bg-[#f1f5f9] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#14b8a6] to-[#0d9488] rounded-full"
                      style={{ width: `${p.share}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Peak hours */}
        <div className="px-5 pt-5">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-bold text-[#1e293b]">Peak hours</h2>
            <span className="text-[10px] text-[#94a3b8]">Weekday average</span>
          </div>
          <div className="bg-white rounded-2xl border border-[#e2e8f0] p-3.5">
            <div className="flex items-end gap-1 h-24">
              {peakHours.map((bar, i) => {
                const isPeak = bar.v >= 88;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <div className="w-full flex-1 flex items-end">
                      <div
                        className={`w-full rounded-t-md transition-all ${
                          isPeak ? "bg-gradient-to-t from-[#f97316] to-[#fb923c]" : "bg-gradient-to-t from-[#14b8a6] to-[#5eead4]"
                        }`}
                        style={{ height: `${bar.v}%` }}
                      />
                    </div>
                    <span className="text-[9px] text-[#94a3b8] font-medium">{bar.h}</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-2 pt-2 border-t border-[#f1f5f9] flex items-center gap-2">
              <Sparkles className="w-3 h-3 text-[#f97316]" />
              <p className="text-[11px] text-[#475569]">
                Noon–3pm drives <span className="font-bold text-[#1e293b]">42%</span> of daily visits
              </p>
            </div>
          </div>
        </div>

        {/* Feature usage */}
        <div className="px-5 pt-5">
          <h2 className="text-sm font-bold text-[#1e293b] mb-2">Feature usage</h2>
          <div className="bg-white rounded-2xl border border-[#e2e8f0] p-3 space-y-3">
            {featureUsage.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.name}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-6 h-6 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: `${f.color}1a` }}
                      >
                        <Icon className="w-3.5 h-3.5" style={{ color: f.color }} />
                      </div>
                      <p className="text-xs font-semibold text-[#1e293b]">{f.name}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-[#334155] tabular-nums">
                        {f.users.toLocaleString()}
                      </span>
                      <span className="text-[10px] text-[#94a3b8] ml-1">· {f.pct}%</span>
                    </div>
                  </div>
                  <div className="h-1 bg-[#f1f5f9] rounded-full overflow-hidden ml-8">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${f.pct}%`, backgroundColor: f.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Visitor insights */}
        <div className="px-5 pt-5">
          <h2 className="text-sm font-bold text-[#1e293b] mb-2">Visitor insights</h2>
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-white rounded-xl border border-[#e2e8f0] p-3">
              <Users className="w-3.5 h-3.5 text-[#6366f1] mb-1" />
              <p className="text-[9px] uppercase tracking-wider text-[#94a3b8] font-semibold">Unique</p>
              <p className="text-sm font-bold text-[#1e293b] mt-0.5">{data.uniqueVisitors}</p>
            </div>
            <div className="bg-white rounded-xl border border-[#e2e8f0] p-3">
              <TrendingUp className="w-3.5 h-3.5 text-[#14b8a6] mb-1" />
              <p className="text-[9px] uppercase tracking-wider text-[#94a3b8] font-semibold">Returning</p>
              <p className="text-sm font-bold text-[#1e293b] mt-0.5">{data.returning}</p>
            </div>
            <div className="bg-white rounded-xl border border-[#e2e8f0] p-3">
              <Clock className="w-3.5 h-3.5 text-[#f97316] mb-1" />
              <p className="text-[9px] uppercase tracking-wider text-[#94a3b8] font-semibold">Avg. stay</p>
              <p className="text-sm font-bold text-[#1e293b] mt-0.5">{data.avgDuration}</p>
            </div>
          </div>
        </div>

        {/* Accessibility highlight */}
        <div className="px-5 pt-5">
          <div className="bg-gradient-to-br from-[#eef2ff] to-[#e0e7ff] rounded-2xl border border-[#c7d2fe] p-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 bg-gradient-to-br from-[#6366f1] to-[#4f46e5] rounded-xl flex items-center justify-center shrink-0">
                <Accessibility className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold text-[#1e293b]">Accessibility matters</p>
                <p className="text-[11px] text-[#475569] mt-0.5 leading-snug">
                  <span className="font-bold text-[#4338ca]">1,472 visitors</span> used accessible routes this month —
                  up <span className="font-bold text-[#4338ca]">31%</span> since launch.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
