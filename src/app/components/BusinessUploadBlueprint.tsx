import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import {
  ChevronLeft, FileUp, Check, X, FileText, Loader2, Building2,
  Layers, Sparkles, CheckCircle2, Plus,
} from "lucide-react";

type Step = "details" | "upload" | "processing" | "review" | "published";

interface UploadedFile {
  name: string;
  size: string;
  floor: string;
}

const SAMPLE_FILES: UploadedFile[] = [
  { name: "GroundFloor_Plan.pdf", size: "2.4 MB", floor: "Floor 1" },
  { name: "Level2_Arch.dwg", size: "1.1 MB", floor: "Floor 2" },
  { name: "Level3_Rooftop.pdf", size: "890 KB", floor: "Floor 3" },
];

export function BusinessUploadBlueprint() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>("details");
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [spaceType, setSpaceType] = useState<"office" | "campus" | "retail" | "hospital" | "">("");
  const [floorCount, setFloorCount] = useState(3);
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [uploadPct, setUploadPct] = useState(0);
  const [processPct, setProcessPct] = useState(0);
  const [processStage, setProcessStage] = useState("Uploading blueprint…");

  const detailsValid = name.trim().length > 1 && spaceType !== "";

  // Simulated upload progress when files are added
  useEffect(() => {
    if (step !== "upload" || files.length === 0) return;
    if (uploadPct >= 100) return;
    const t = setInterval(() => {
      setUploadPct((p) => Math.min(100, p + 6));
    }, 90);
    return () => clearInterval(t);
  }, [step, files.length, uploadPct]);

  // Processing animation
  useEffect(() => {
    if (step !== "processing") return;
    const stages = [
      { at: 20, label: "Reading geometry…" },
      { at: 45, label: "Detecting walls & corridors…" },
      { at: 70, label: "Identifying rooms & doors…" },
      { at: 90, label: "Building walkable paths…" },
    ];
    const t = setInterval(() => {
      setProcessPct((p) => {
        const next = Math.min(100, p + 3);
        const stage = stages.find((s) => next >= s.at && next < s.at + 3);
        if (stage) setProcessStage(stage.label);
        if (next >= 100) setTimeout(() => setStep("review"), 400);
        return next;
      });
    }, 120);
    return () => clearInterval(t);
  }, [step]);

  const addSampleFile = () => {
    const next = SAMPLE_FILES[files.length % SAMPLE_FILES.length];
    if (files.length < floorCount) {
      setFiles([...files, { ...next, floor: `Floor ${files.length + 1}` }]);
      setUploadPct(0);
    }
  };

  const removeFile = (idx: number) => {
    setFiles(files.filter((_, i) => i !== idx));
  };

  const handlePrimary = () => {
    if (step === "details") setStep("upload");
    else if (step === "upload") setStep("processing");
    else if (step === "review") setStep("published");
    else if (step === "published") navigate("/analytics");
  };

  const handleBack = () => {
    if (step === "details") navigate("/business/add-space");
    else if (step === "upload") setStep("details");
    else if (step === "review") setStep("upload");
    else navigate("/analytics");
  };

  const stepIndex = ["details", "upload", "processing", "review"].indexOf(step);
  const totalSteps = 4;

  return (
    <div className="flex flex-col h-full bg-[#f8fafc]">
      {/* Header */}
      <div className="shrink-0 px-5 pt-14 pb-3 bg-white z-30 border-b border-[#e2e8f0]">
        <button onClick={handleBack} className="mb-2 p-1 -ml-1" disabled={step === "processing" || step === "published"}>
          <ChevronLeft className="w-5 h-5 text-[#64748b]" />
        </button>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-gradient-to-br from-[#14b8a6] to-[#0d9488] rounded-lg flex items-center justify-center">
              <FileUp className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-[#1e293b]">Upload blueprint</h1>
              <p className="text-[11px] text-[#64748b]">
                {step === "details" && "Tell us about your space"}
                {step === "upload" && "Upload your floor plans"}
                {step === "processing" && "Analyzing your files…"}
                {step === "review" && "Review the auto-detected map"}
                {step === "published" && "Your space is live"}
              </p>
            </div>
          </div>
        </div>
        {/* Step progress */}
        {step !== "published" && (
          <div className="mt-3 flex gap-1">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <div
                key={i}
                className={`flex-1 h-1 rounded-full transition-all ${
                  i <= stepIndex ? "bg-[#14b8a6]" : "bg-[#e2e8f0]"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-5 pt-4 pb-24">
        {/* ===== STEP 1: DETAILS ===== */}
        {step === "details" && (
          <div className="space-y-4">
            <div>
              <label className="text-[11px] font-bold text-[#334155] uppercase tracking-wider mb-1.5 block">
                Space name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Maple Hall · Downtown"
                className="w-full px-3.5 py-2.5 bg-white rounded-xl border border-[#e2e8f0] text-sm text-[#1e293b] placeholder-[#94a3b8] focus:outline-none focus:border-[#14b8a6]"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-[#334155] uppercase tracking-wider mb-1.5 block">
                Address <span className="text-[#94a3b8] font-normal">(optional)</span>
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="123 Main St, City"
                className="w-full px-3.5 py-2.5 bg-white rounded-xl border border-[#e2e8f0] text-sm text-[#1e293b] placeholder-[#94a3b8] focus:outline-none focus:border-[#14b8a6]"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-[#334155] uppercase tracking-wider mb-1.5 block">
                Space type
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "office", label: "Office" },
                  { id: "campus", label: "Campus" },
                  { id: "retail", label: "Retail / mall" },
                  { id: "hospital", label: "Hospital" },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setSpaceType(t.id as typeof spaceType)}
                    className={`px-3 py-2.5 rounded-xl border-2 text-xs font-semibold transition-all ${
                      spaceType === t.id
                        ? "border-[#14b8a6] bg-[#f0fdfa] text-[#0d9488]"
                        : "border-[#e2e8f0] bg-white text-[#475569]"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-[#334155] uppercase tracking-wider mb-1.5 block">
                Number of floors
              </label>
              <div className="flex items-center gap-3 bg-white rounded-xl border border-[#e2e8f0] px-3 py-2">
                <button
                  onClick={() => setFloorCount(Math.max(1, floorCount - 1))}
                  className="w-8 h-8 rounded-lg bg-[#f1f5f9] flex items-center justify-center text-[#475569] font-bold"
                >
                  −
                </button>
                <div className="flex-1 text-center">
                  <p className="text-lg font-bold text-[#1e293b]">{floorCount}</p>
                  <p className="text-[10px] text-[#94a3b8]">
                    {floorCount === 1 ? "floor" : "floors"}
                  </p>
                </div>
                <button
                  onClick={() => setFloorCount(Math.min(20, floorCount + 1))}
                  className="w-8 h-8 rounded-lg bg-[#f1f5f9] flex items-center justify-center text-[#475569] font-bold"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ===== STEP 2: UPLOAD ===== */}
        {step === "upload" && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border-2 border-dashed border-[#cbd5e1] p-5 text-center">
              <div className="w-12 h-12 bg-gradient-to-br from-[#14b8a6] to-[#0d9488] rounded-2xl flex items-center justify-center mx-auto mb-2">
                <FileUp className="w-6 h-6 text-white" />
              </div>
              <p className="text-sm font-bold text-[#1e293b]">Drop blueprints here</p>
              <p className="text-[11px] text-[#64748b] mt-0.5 mb-3">
                PDF, DWG, DXF, PNG or JPG · up to 50 MB
              </p>
              <button
                onClick={addSampleFile}
                disabled={files.length >= floorCount}
                className={`px-4 py-2 rounded-xl text-xs font-bold ${
                  files.length >= floorCount
                    ? "bg-[#f1f5f9] text-[#94a3b8]"
                    : "bg-[#14b8a6] text-white hover:bg-[#0d9488]"
                }`}
              >
                {files.length >= floorCount ? "All floors uploaded" : "Choose file"}
              </button>
              <p className="text-[10px] text-[#94a3b8] mt-2">
                {files.length} of {floorCount} floor{floorCount > 1 ? "s" : ""} uploaded
              </p>
            </div>

            {files.length > 0 && (
              <div className="bg-white rounded-2xl border border-[#e2e8f0] p-3 space-y-2">
                {files.map((f, i) => {
                  const isLast = i === files.length - 1 && uploadPct < 100;
                  return (
                    <div key={i} className="flex items-center gap-2.5">
                      <div className="w-8 h-8 bg-[#f0fdfa] rounded-lg flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4 text-[#0d9488]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-semibold text-[#1e293b] truncate">{f.name}</p>
                          <span className="text-[9px] px-1.5 py-0.5 bg-[#f1f5f9] text-[#64748b] rounded-full font-semibold shrink-0">
                            {f.floor}
                          </span>
                        </div>
                        <p className="text-[10px] text-[#94a3b8]">{f.size}</p>
                        {isLast && uploadPct < 100 && (
                          <div className="h-1 bg-[#f1f5f9] rounded-full mt-1 overflow-hidden">
                            <div
                              className="h-full bg-[#14b8a6] transition-all"
                              style={{ width: `${uploadPct}%` }}
                            />
                          </div>
                        )}
                      </div>
                      {isLast && uploadPct < 100 ? (
                        <Loader2 className="w-4 h-4 text-[#14b8a6] animate-spin shrink-0" />
                      ) : (
                        <button onClick={() => removeFile(i)} className="p-1 shrink-0">
                          <X className="w-4 h-4 text-[#94a3b8]" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="bg-[#f0fdfa] border border-[#99f6e4] rounded-xl p-3 flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-[#0d9488] mt-0.5 shrink-0" />
              <p className="text-[11px] text-[#0f766e] leading-snug">
                We'll auto-detect walls, corridors, rooms and door positions. You can tweak anything in the editor after.
              </p>
            </div>
          </div>
        )}

        {/* ===== STEP 3: PROCESSING ===== */}
        {step === "processing" && (
          <div className="flex flex-col items-center justify-center pt-10">
            <div className="relative w-24 h-24 mb-6">
              <div className="absolute inset-0 rounded-full border-4 border-[#e2e8f0]" />
              <div
                className="absolute inset-0 rounded-full border-4 border-transparent border-t-[#14b8a6]"
                style={{ transform: `rotate(${processPct * 3.6}deg)`, transition: "transform 0.1s" }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-lg font-bold text-[#0d9488]">{processPct}%</span>
              </div>
            </div>
            <p className="text-sm font-bold text-[#1e293b] mb-1">{processStage}</p>
            <p className="text-[11px] text-[#64748b] text-center max-w-xs">
              Analyzing {files.length} floor{files.length > 1 ? "s" : ""} · usually takes under 2 minutes
            </p>
            <div className="mt-6 w-full bg-white rounded-xl border border-[#e2e8f0] p-3 space-y-2">
              {[
                { at: 20, label: "Read geometry" },
                { at: 45, label: "Detect walls & corridors" },
                { at: 70, label: "Identify rooms & doors" },
                { at: 90, label: "Build walkable paths" },
              ].map((stage, i) => {
                const done = processPct >= stage.at + 10;
                const active = processPct >= stage.at && !done;
                return (
                  <div key={i} className="flex items-center gap-2">
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 text-[#14b8a6]" />
                    ) : active ? (
                      <Loader2 className="w-4 h-4 text-[#14b8a6] animate-spin" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border-2 border-[#e2e8f0]" />
                    )}
                    <span
                      className={`text-xs ${
                        done ? "text-[#334155]" : active ? "text-[#0d9488] font-bold" : "text-[#94a3b8]"
                      }`}
                    >
                      {stage.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ===== STEP 4: REVIEW ===== */}
        {step === "review" && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-[#e2e8f0] p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#0d9488]" />
                  <p className="text-sm font-bold text-[#1e293b]">{name || "New space"}</p>
                </div>
                <span className="text-[9px] px-2 py-0.5 bg-[#f0fdfa] text-[#0d9488] rounded-full font-bold uppercase">
                  Draft
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 mb-3">
                {[
                  { label: "Floors", value: `${floorCount}` },
                  { label: "Rooms", value: "47" },
                  { label: "Doors", value: "62" },
                ].map((s, i) => (
                  <div key={i} className="bg-[#f8fafc] rounded-lg p-2.5 text-center">
                    <p className="text-lg font-bold text-[#1e293b]">{s.value}</p>
                    <p className="text-[10px] text-[#64748b]">{s.label}</p>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-[#475569]">
                Auto-detection complete. Everything below can be renamed, resized, or deleted in the editor.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-[#e2e8f0] p-3">
              <p className="text-[11px] font-bold text-[#334155] uppercase tracking-wider mb-2">
                Detected per floor
              </p>
              <div className="space-y-2">
                {Array.from({ length: Math.min(floorCount, 4) }).map((_, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Layers className="w-3.5 h-3.5 text-[#64748b]" />
                      <span className="text-xs text-[#1e293b]">Floor {i + 1}</span>
                    </div>
                    <span className="text-[11px] text-[#64748b]">
                      {12 + i * 3} rooms · {16 + i * 4} doors
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ===== STEP 5: PUBLISHED ===== */}
        {step === "published" && (
          <div className="flex flex-col items-center justify-center pt-16 text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-[#14b8a6] to-[#0d9488] rounded-full flex items-center justify-center mb-4 shadow-lg shadow-teal-500/30">
              <Check className="w-10 h-10 text-white" strokeWidth={3} />
            </div>
            <h2 className="text-lg font-bold text-[#1e293b] mb-1">Space published</h2>
            <p className="text-xs text-[#64748b] max-w-xs mb-6">
              {name || "Your space"} is live. Visitors can search for it and navigate to any room.
            </p>
            <div className="w-full bg-white rounded-2xl border border-[#e2e8f0] p-4 text-left">
              <p className="text-[11px] font-bold text-[#334155] uppercase tracking-wider mb-2">Next steps</p>
              <ul className="space-y-1.5 text-[11px] text-[#475569]">
                <li className="flex items-center gap-2">
                  <Plus className="w-3 h-3 text-[#0d9488]" /> Invite your team to edit rooms
                </li>
                <li className="flex items-center gap-2">
                  <Plus className="w-3 h-3 text-[#0d9488]" /> Generate QR codes for entry points
                </li>
                <li className="flex items-center gap-2">
                  <Plus className="w-3 h-3 text-[#0d9488]" /> Enable analytics to track visits
                </li>
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Footer CTA */}
      {step !== "processing" && (
        <div className="shrink-0 bg-white border-t border-[#e2e8f0] px-5 py-3">
          <button
            onClick={handlePrimary}
            disabled={
              (step === "details" && !detailsValid) ||
              (step === "upload" && (files.length === 0 || uploadPct < 100))
            }
            className={`w-full py-3 rounded-xl text-sm font-bold transition-all ${
              (step === "details" && !detailsValid) ||
              (step === "upload" && (files.length === 0 || uploadPct < 100))
                ? "bg-[#e2e8f0] text-[#94a3b8]"
                : "bg-gradient-to-r from-[#14b8a6] to-[#0d9488] text-white shadow-md shadow-teal-500/25 active:scale-[0.99]"
            }`}
          >
            {step === "details" && "Continue"}
            {step === "upload" && (files.length === 0 ? "Add a file to continue" : uploadPct < 100 ? "Uploading…" : "Analyze blueprints")}
            {step === "review" && "Publish space"}
            {step === "published" && "Go to dashboard"}
          </button>
        </div>
      )}
    </div>
  );
}
