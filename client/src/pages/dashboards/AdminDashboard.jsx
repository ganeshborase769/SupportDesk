
import { useEffect, useState } from "react";
import AllTickets from "../AllTickets";
import Sidebar from "../../components/dashboard/Sidebar";
import Topbar from "../../components/dashboard/Topbar";
import StatsCards from "../../components/dashboard/StatsCards";
import DashboardCharts from "../../components/dashboard/DashboardCharts";
import RecentTickets from "../../components/dashboard/RecentTickets";
import { CalendarDays } from "lucide-react";
import Agents from "../Agents";
import Notifications from "../Notifications";
import Reports from "../Reports";
import Analytics from "../Analytics";
import Settings from "../Settings";
import api from "../../services/api";

function AdminDashboard({ user, onLogout }) {
  const [activePage, setActivePage] = useState("Overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchUnreadCount = async () => {
      try {
        const response = await api.get("/notifications", {
          params: { page: 1, limit: 1 },
        });

        setUnreadCount(response.data.unreadCount || 0);
      } catch (error) {
        console.error("Failed to fetch unread notifications:", error);
      }
    };

    fetchUnreadCount();
  }, []);

  const handleNavigation = (page) => {
    setActivePage(page);
    setMobileMenuOpen(false);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#F4F8F5]">

      {/* Desktop Sidebar */}
      <div className="hidden h-screen shrink-0 lg:block">
        <Sidebar
          onLogout={onLogout}
          activePage={activePage}
          onNavigate={handleNavigation}
          user={user}
          unreadCount={unreadCount}
        />
      </div>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden">
          <div
            className="absolute inset-0 bg-slate-950/60"
            onClick={() => setMobileMenuOpen(false)}
          />

          <div className="absolute left-0 top-0 h-full w-72 max-w-[85vw] overflow-y-auto shadow-2xl">
            <Sidebar
              mobile
              onLogout={onLogout}
              activePage={activePage}
              onNavigate={handleNavigation}
              user={user}
              unreadCount={unreadCount}
              onClose={() => setMobileMenuOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        <Topbar
          activePage={activePage}
          user={user}
          onLogout={onLogout}
          onNavigate={handleNavigation}
          onMenuClick={() => setMobileMenuOpen(true)}
        />

        {activePage === "Overview" ? (
          <div className="flex-1 space-y-7 p-5 sm:p-7 lg:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-[#087A45]">
                  Admin Workspace
                </p>
                <h1 className="mt-1 text-2xl font-bold text-[#123B5D]">
                  Dashboard Overview
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Monitor and manage your customer support operations.
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500 shadow-sm">
                <CalendarDays size={17} />
                {new Date().toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </div>
            </div>

            <StatsCards />
            <DashboardCharts />

            <RecentTickets
              onViewAll={() => handleNavigation("All Tickets")}
            />

            <footer className="py-3 text-center text-xs text-slate-400">
              © {new Date().getFullYear()} SupportDesk. All rights reserved.
            </footer>
          </div>
        ) : activePage === "All Tickets" ? (
          <AllTickets />
        ) : activePage.trim() === "Agents" ? (
          <Agents />
        ) : activePage === "Notifications" ? (
          <Notifications onUnreadCountChange={setUnreadCount} />
        ) : activePage === "Reports" ? (
          <Reports />
        ) : activePage === "Analytics" ? (
          <Analytics />
        ) : activePage === "Settings" ? (
          <Settings
            user={user}
            onUserUpdate={(updatedUser) => {
              localStorage.setItem(
                "supportdesk_user",
                JSON.stringify(updatedUser)
              );
            }}
          />
        ) : (
          <div className="min-h-[80vh] p-5 sm:p-7 lg:p-8">
            <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
              <p className="text-sm font-semibold text-[#087A45]">
                Admin Workspace
              </p>

              <h1 className="mt-2 text-2xl font-bold text-[#123B5D]">
                {activePage}
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                {activePage} page is coming next.
              </p>

              <button
                type="button"
                onClick={() => handleNavigation("Overview")}
                className="mt-6 rounded-xl bg-[#087A45] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#066238]"
              >
                Back to Overview
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;
