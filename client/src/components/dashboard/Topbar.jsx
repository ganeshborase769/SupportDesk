
import {
  Search,
  Bell,
  HelpCircle,
  ChevronDown,
  CalendarDays,
} from "lucide-react";

function Topbar({ activePage = "Overview" }) {
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const pageTitles = {
    Overview: "Dashboard Overview",
    "All Tickets": "All Tickets",
    Agents: "Agent Management",
    Analytics: "Analytics Overview",
    Reports: "Ticket Reports",
    Notifications: "Notifications Inbox",
    Settings: "Settings",
  };

  const title = pageTitles[activePage] || activePage;

  return (
    <header className="sticky top-0 z-30 flex h-[82px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-8 backdrop-blur-xl">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-[#123B5D]">
          {title}
        </h2>

        <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
          <CalendarDays size={14} />
          <span>{today}</span>
        </div>
      </div>

      <div className="flex items-center gap-5">
        <div className="hidden w-64 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 transition focus-within:border-[#087A45] focus-within:bg-white md:flex">
          <Search size={18} className="text-slate-400" />
          <input
            type="text"
            placeholder="Search anything..."
            className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
          />
          <span className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] text-slate-400">
            /
          </span>
        </div>

        <button
          type="button"
          aria-label="Help"
          className="hidden rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-[#087A45] sm:block"
        >
          <HelpCircle size={21} />
        </button>

        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-xl p-2.5 text-slate-500 transition hover:bg-green-50 hover:text-[#087A45]"
        >
          <Bell size={21} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-red-500" />
        </button>

        <div className="hidden h-9 w-px bg-slate-200 sm:block" />

        <button
          type="button"
          className="flex items-center gap-3 rounded-xl py-1 transition hover:bg-slate-50"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#123B5D] text-sm font-bold text-white ring-4 ring-slate-100">
            A
          </div>

          <div className="hidden text-left sm:block">
            <p className="text-sm font-semibold text-[#123B5D]">
              Administrator
            </p>
            <p className="text-xs text-slate-500">Super Admin</p>
          </div>

          <ChevronDown size={16} className="hidden text-slate-400 sm:block" />
        </button>
      </div>
    </header>
  );
}

export default Topbar;
