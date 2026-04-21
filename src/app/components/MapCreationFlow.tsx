import { useState } from "react";
import { useNavigate } from "react-router";
import { FileUp, Scan, Check, ChevronLeft } from "lucide-react";

export function MapCreationFlow() {
  const navigate = useNavigate();
  const [selectedOption, setSelectedOption] = useState<"upload" | "scan" | null>(null);

  const handleContinue = () => {
    navigate("/map");
  };

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="flex-1">
        {/* Header */}
        <div className="px-5 pt-14 pb-4">
          <button onClick={() => navigate("/")} className="mb-3 p-1 -ml-1">
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <p className="text-gray-900 text-xs font-medium mb-1">Step 2 of 3</p>
          <h1 className="text-xl font-bold mb-1">Create Your Map</h1>
          <p className="text-xs text-gray-600">Pick how you want to bring your space into GuideAble</p>
        </div>

        {/* Content */}
        <div className="px-5">
          <h2 className="font-semibold text-sm mb-3">Choose how to set up your space:</h2>

          {/* Upload Floor Plan */}
          <div
            onClick={() => setSelectedOption("upload")}
            className={`relative border-2 rounded-2xl p-4 mb-3 cursor-pointer transition-all ${
              selectedOption === "upload" ? "border-black bg-gray-50" : "border-gray-200 bg-white"
            }`}
          >
            {selectedOption === "upload" && (
              <div className="absolute top-3 right-3 w-5 h-5 bg-black rounded-full flex items-center justify-center">
                <Check className="w-3 h-3 text-white" />
              </div>
            )}
            <div className="flex items-start gap-3 mb-2">
              <div className={`p-1.5 rounded-lg ${selectedOption === "upload" ? "bg-black" : "bg-gray-200"}`}>
                <FileUp className={`w-4 h-4 ${selectedOption === "upload" ? "text-white" : "text-gray-700"}`} />
              </div>
              <h3 className="font-semibold text-sm">Upload Floor Plan</h3>
            </div>
            <ul className="ml-10 space-y-0.5 text-xs text-gray-700">
              <li>• Upload PDF / CAD / Image</li>
              <li>• Best if you already have layouts</li>
            </ul>
            <button
              onClick={(e) => { e.stopPropagation(); setSelectedOption("upload"); }}
              className={`w-full mt-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                selectedOption === "upload" ? "bg-black text-white" : "bg-white text-black border border-black"
              }`}
            >
              Select
            </button>
          </div>

          {/* Scan */}
          <div
            onClick={() => setSelectedOption("scan")}
            className={`relative border-2 rounded-2xl p-4 cursor-pointer transition-all ${
              selectedOption === "scan" ? "border-black bg-gray-50" : "border-gray-200 bg-white"
            }`}
          >
            {selectedOption === "scan" && (
              <div className="absolute top-3 right-3 w-5 h-5 bg-black rounded-full flex items-center justify-center">
                <Check className="w-3 h-3 text-white" />
              </div>
            )}
            <div className="flex items-start gap-3 mb-2">
              <div className={`p-1.5 rounded-lg ${selectedOption === "scan" ? "bg-black" : "bg-gray-200"}`}>
                <Scan className={`w-4 h-4 ${selectedOption === "scan" ? "text-white" : "text-gray-700"}`} />
              </div>
              <h3 className="font-semibold text-sm">Scan Your Space</h3>
            </div>
            <ul className="ml-10 space-y-0.5 text-xs text-gray-700">
              <li>• Walk through with phone</li>
              <li>• Auto-generate 3D map</li>
            </ul>
            <button
              onClick={(e) => { e.stopPropagation(); setSelectedOption("scan"); }}
              className={`w-full mt-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                selectedOption === "scan" ? "bg-black text-white" : "bg-white text-black border border-black"
              }`}
            >
              Select
            </button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="sticky bottom-0 bg-white border-t border-gray-200 px-5 py-4">
        {/* Progress */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1">
            <Check className="w-3 h-3 text-black" />
            <span className="text-[10px] text-gray-600">Step 1</span>
          </div>
          <div className="flex-1 mx-2 h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full w-2/3 bg-black rounded-full" />
          </div>
          <span className="text-[10px] font-medium text-black">Step 2</span>
          <div className="flex-1 mx-2 h-1.5 bg-gray-200 rounded-full" />
          <span className="text-[10px] text-gray-400">Step 3</span>
        </div>

        <button
          onClick={handleContinue}
          disabled={!selectedOption}
          className={`w-full py-3 rounded-xl text-sm font-semibold transition-all ${
            selectedOption ? "bg-black text-white" : "bg-gray-200 text-gray-400 cursor-not-allowed"
          }`}
        >
          Continue
        </button>
      </div>
    </div>
  );
}