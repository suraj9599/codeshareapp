
import { X } from "lucide-react";

export default function SettingsPanel({
  onClose,
  fontSize,
  setFontSize,
  lineWrapping,
  setLineWrapping,
}) {
  return (
    <div className="absolute right-20 top-3 z-30 w-72 rounded-xl border border-[#45464b] bg-[#303640] p-5 text-white shadow-2xl">
      <div className="mb-5 flex items-center justify-between">
        <h3 className="font-semibold">Editor Settings</h3>

        <button
          onClick={onClose}
          className="rounded-md p-1 hover:bg-[#454b55]"
          aria-label="Close settings"
        >
          <X size={19} />
        </button>
      </div>

      <div className="mb-6">
        <div className="mb-3 flex items-center justify-between">
          <label className="text-sm text-gray-300">
            Font Size
          </label>

          <span className="text-sm font-medium">
            {fontSize}px
          </span>
        </div>

        <input
          type="range"
          min="12"
          max="24"
          value={fontSize}
          onChange={(e) =>
            setFontSize(Number(e.target.value))
          }
          className="w-full accent-pink-500"
        />
      </div>

      <div className="flex items-center justify-between">
        <label htmlFor="line-wrapping" className="text-sm text-gray-300">
          Line Wrapping
        </label>

        <input
          id="line-wrapping"
          type="checkbox"
          checked={lineWrapping}
          onChange={(e) =>
            setLineWrapping(e.target.checked)
          }
          className="h-4 w-4 accent-pink-500"
        />
      </div>
    </div>
  );
}
