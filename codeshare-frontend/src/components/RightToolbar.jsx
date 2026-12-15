
import {
  Settings,
  Download,
  Plus,
  Info,
} from "lucide-react";

export default function RightToolbar({
  onSettings,
  onDownload,
  onNew,
  onInfo,
}) {
  const tools = [
    {
      icon: Settings,
      label: "Editor Settings",
      action: onSettings,
    },
    {
      icon: Download,
      label: "Download Code",
      action: onDownload,
    },
    {
      icon: Plus,
      label: "New Codeshare",
      action: onNew,
    },
  ];

  return (
    <aside className="flex w-16 shrink-0 flex-col items-center border-l border-[#41454e] bg-[#303640] text-gray-300">
      <div className="flex w-full flex-col">
        {tools.map(({ icon: Icon, label, action }) => (
          <button
            key={label}
            onClick={action}
            title={label}
            aria-label={label}
            className="flex h-16 w-full items-center justify-center border-b border-[#41454e] transition hover:bg-[#414854] hover:text-white"
          >
            <Icon size={25} strokeWidth={2.2} />
          </button>
        ))}
      </div>

      <div className="mt-auto w-full">
        <button
          onClick={onInfo}
          title="About CodeShare"
          aria-label="About CodeShare"
          className="flex h-16 w-full items-center justify-center border-t border-[#41454e] transition hover:bg-[#414854] hover:text-white"
        >
          <Info size={25} />
        </button>
      </div>
    </aside>
  );
}
