
import {
  LayoutDashboard,
  Ticket,
  Users,
  BarChart3,
  FileText,
  Bell,
  Settings,
  Headset,
  LogOut,
  X,
} from "lucide-react";

const menuItems = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "All Tickets", icon: Ticket },
  { name: "Agents", icon: Users },
  { name: "Analytics", icon: BarChart3 },
  { name: "Reports", icon: FileText },
  { name: "Notifications", icon: Bell },
];

function Sidebar({
  onLogout,
  activePage = "Overview",
  onNavigate,
  user,
  mobile = false,
  onClose,
  unreadCount = 0,
}) {
  const handleNavigation = (page) => {
    onNavigate?.(page);
    onClose?.();
  };

  const handleLogout = () => {
    onClose?.();
    onLogout?.();
  };

  return (
    <aside
      className={`flex h-full w-72 shrink-0 flex-col bg-[#123B5D] px-5 py-6 text-white ${
        mobile ? "min-h-screen" : "h-screen"
      }`}
    >
      <div className="mb-10 flex items-center justify-between px-2">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#087A45] shadow-lg">
            <Headset size={25} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">SupportDesk</h1>
            <p className="text-[10px] tracking-[2px] text-slate-300">
              ADMIN PORTAL
            </p>
          </div>
        </div>

        {mobile && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-lg p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <X size={21} />
          </button>
        )}
      </div>

      <div className="mb-7 rounded-xl border border-white/10 bg-white/5 p-3">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
          Workspace
        </p>
        <p className="mt-1 text-sm font-semibold">Support Operations</p>
        <div className="mt-2 flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-green-400" />
          <span className="text-xs text-slate-300">System operational</span>
        </div>
      </div>

      <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[2px] text-slate-400">
        Main Menu
      </p>

      <nav className="flex-1 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = activePage === item.name;

          return (
            <button
              key={item.name}
              type="button"
              onClick={() => handleNavigation(item.name)}
              className={`group flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                active
                  ? "bg-[#087A45] text-white shadow-lg shadow-green-950/20"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon size={19} />
              <span>{item.name}</span>

              {item.name === "Notifications" && unreadCount > 0 && (
                <span className="ml-auto rounded-full bg-[#F5B82E] px-2 py-0.5 text-[10px] font-bold text-[#123B5D]">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-white/10 pt-5">
        <button
          type="button"
          onClick={() => handleNavigation("Settings")}
          className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
            activePage === "Settings"
              ? "bg-[#087A45] text-white"
              : "text-slate-300 hover:bg-white/10 hover:text-white"
          }`}
        >
          <Settings size={19} />
          Settings
        </button>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-300 transition hover:bg-red-500/10 hover:text-red-200"
        >
          <LogOut size={19} />
          Logout
        </button>
      </div>

      <div className="mt-5 flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5B82E] font-bold text-[#123B5D]">
          {(user?.name || "Admin").charAt(0).toUpperCase()}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">
            {user?.name || "Administrator"}
          </p>
          <p className="text-xs text-slate-400">Super Admin</p>
        </div>

        <span className="h-2 w-2 rounded-full bg-green-400" />
      </div>
    </aside>
  );
}

export default Sidebar;
