import { RouterProvider } from "react-router";
import { router } from "./routes";

export default function App() {
  return (
    <div className="min-h-screen bg-[#f1f5f9] flex items-center justify-center p-4">
      {/* Mobile Phone Frame */}
      <div className="relative w-[390px] h-[844px] bg-[#334155] rounded-[55px] shadow-2xl p-[12px] shrink-0">
        {/* Outer bezel highlight */}
        <div className="absolute inset-0 rounded-[55px] border border-[#475569] pointer-events-none" />

        {/* Screen */}
        <div className="relative w-full h-full bg-white rounded-[43px] overflow-hidden">
          {/* Status Bar */}
          <div className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between px-8 pt-3 pb-1 bg-gradient-to-b from-[#f8fafc] to-transparent backdrop-blur-sm">
            <span className="text-xs font-semibold text-[#334155]">9:41</span>
            <div className="flex items-center gap-1.5">
              {/* Signal */}
              <div className="flex items-end gap-[2px]">
                <div className="w-[3px] h-[4px] bg-black rounded-sm" />
                <div className="w-[3px] h-[6px] bg-black rounded-sm" />
                <div className="w-[3px] h-[8px] bg-black rounded-sm" />
                <div className="w-[3px] h-[10px] bg-black rounded-sm" />
              </div>
              {/* WiFi */}
              <svg className="w-[15px] h-[11px]" viewBox="0 0 15 11" fill="black">
                <path d="M7.5 10.5a1.25 1.25 0 100-2.5 1.25 1.25 0 000 2.5z" />
                <path d="M4.6 7.4a4.2 4.2 0 015.8 0" stroke="black" strokeWidth="1.2" fill="none" strokeLinecap="round" />
                <path d="M2.3 5.1a7 7 0 0110.4 0" stroke="black" strokeWidth="1.2" fill="none" strokeLinecap="round" />
                <path d="M0 2.8a10 10 0 0115 0" stroke="black" strokeWidth="1.2" fill="none" strokeLinecap="round" />
              </svg>
              {/* Battery */}
              <div className="flex items-center gap-[1px]">
                <div className="w-[22px] h-[11px] border border-black rounded-[3px] p-[1.5px]">
                  <div className="w-full h-full bg-black rounded-[1px]" />
                </div>
                <div className="w-[1.5px] h-[4px] bg-black rounded-r-sm" />
              </div>
            </div>
          </div>

          {/* Notch / Dynamic Island */}
          <div className="absolute top-[10px] left-1/2 -translate-x-1/2 w-[126px] h-[34px] bg-black rounded-full z-50" />

          {/* App Content */}
          <div className="w-full h-full overflow-hidden scrollbar-hide">
            <RouterProvider router={router} />
          </div>

          {/* Home Indicator */}
          <div className="absolute bottom-[6px] left-1/2 -translate-x-1/2 w-[134px] h-[5px] bg-black/30 rounded-full z-50" />
        </div>
      </div>
    </div>
  );
}