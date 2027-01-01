
import { useState } from "react";
import { createPortal } from "react-dom";
import {
  Bell,
  ChevronDown,
  CalendarDays,
  UserRound,
  Settings,
  LogOut,
  Mail,
  ShieldCheck,
  X,
  Menu,
} from "lucide-react";

function Topbar({
  activePage = "Overview",
  user,
  onLogout,
  onNavigate,
  onMenuClick,
}) {
  const [showProfile, setShowProfile] = useState(false);
  const [showProfileDetails, setShowProfileDetails] = useState(false);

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
  const adminName = user?.name || "Administrator";
  const adminEmail = user?.email || "Admin Account";
  const initial = adminName.charAt(0).toUpperCase();

  const openSettings = () => {
    onNavigate?.("Settings");
    setShowProfile(false);
  };

  const handleLogout = () => {
    setShowProfile(false);
    onLogout?.();
  };

  const closeProfileDetails = () => {
    setShowProfileDetails(false);
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-[82px] shrink-0 items-center justify-between border-b border-slate-200/80 bg-white px-4 sm:px-8">

        {/* Mobile Menu + Page Title */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open navigation menu"
            className="rounded-xl p-2.5 text-[#123B5D] transition hover:bg-green-50 hover:text-[#087A45] lg:hidden"
          >
            <Menu size={23} />
          </button>

          <div className="min-w-0">
            <h2 className="truncate text-lg font-bold tracking-tight text-[#123B5D] sm:text-xl">
              {title}
            </h2>

            <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
              <CalendarDays size={14} />
              <span>{today}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-5">
          {/* Notifications */}
          <button
            type="button"
            aria-label="Notifications"
            onClick={() => onNavigate?.("Notifications")}
            className="relative rounded-xl p-2.5 text-slate-500 transition hover:bg-green-50 hover:text-[#087A45]"
          >
            <Bell size={21} />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-red-500" />
          </button>

          <div className="hidden h-9 w-px bg-slate-200 sm:block" />

          {/* Profile Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowProfile((previous) => !previous)}
              aria-expanded={showProfile}
              className="flex items-center gap-2 rounded-xl py-1 transition hover:bg-slate-50 sm:gap-3"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#123B5D] text-sm font-bold text-white ring-4 ring-slate-100">
                {initial}
              </div>

              <div className="hidden text-left sm:block">
                <p className="max-w-[130px] truncate text-sm font-semibold text-[#123B5D]">
                  {adminName}
                </p>
                <p className="text-xs text-slate-500">Super Admin</p>
              </div>

              <ChevronDown
                size={16}
                className={`hidden text-slate-400 transition sm:block ${
                  showProfile ? "rotate-180" : ""
                }`}
              />
            </button>

            {showProfile && (
              <div className="absolute right-0 top-14 z-50 w-72 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
                <div className="bg-[#123B5D] p-5 text-white">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F5B82E] text-lg font-bold text-[#123B5D]">
                      {initial}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate font-semibold">{adminName}</p>
                      <p className="text-xs text-slate-300">Super Admin</p>
                    </div>
                  </div>
                </div>

                <div className="p-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileDetails(true);
                      setShowProfile(false);
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-slate-700 transition hover:bg-green-50 hover:text-[#087A45]"
                  >
                    <UserRound size={18} />
                    Profile Details
                  </button>

                  <button
                    type="button"
                    onClick={openSettings}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-slate-700 transition hover:bg-green-50 hover:text-[#087A45]"
                  >
                    <Settings size={18} />
                    Settings
                  </button>

                  <div className="my-2 border-t border-slate-100" />

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-red-600 transition hover:bg-red-50"
                  >
                    <LogOut size={18} />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Profile Details Modal */}
      {showProfileDetails &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4"
            onClick={closeProfileDetails}
          >
            <div
              className="relative my-auto w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#087A45]">
                    SupportDesk
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-[#123B5D]">
                    Admin Profile
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={closeProfileDetails}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="mb-7 flex flex-col items-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#123B5D] text-3xl font-bold text-white ring-4 ring-green-50">
                  {initial}
                </div>

                <h4 className="mt-3 text-lg font-bold text-[#123B5D]">
                  {adminName}
                </h4>

                <span className="mt-1 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-[#087A45]">
                  Super Admin
                </span>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <div className="rounded-lg bg-green-100 p-2 text-[#087A45]">
                    <UserRound size={19} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">Full Name</p>
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {adminName}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <div className="rounded-lg bg-green-100 p-2 text-[#087A45]">
                    <Mail size={19} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">Email Address</p>
                    <p className="break-all text-sm font-semibold text-slate-800">
                      {adminEmail}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <div className="rounded-lg bg-green-100 p-2 text-[#087A45]">
                    <ShieldCheck size={19} />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Account Role</p>
                    <p className="text-sm font-semibold capitalize text-slate-800">
                      {user?.role || "admin"}
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  closeProfileDetails();
                  openSettings();
                }}
                className="mt-6 w-full rounded-xl bg-[#087A45] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#066238]"
              >
                Edit Profile Settings
              </button>

              <p className="mt-4 text-center text-xs text-slate-400">
                SupportDesk Admin Account
              </p>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

export default Topbar;
