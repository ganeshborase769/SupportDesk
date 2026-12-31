
import { useState } from "react";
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

function AdminDashboard({ user, onLogout }) {
  const [activePage, setActivePage] = useState("Overview");

  return (
    <div className="min-h-screen bg-[#F4F8F5]">
      <div className="flex">
        <div className="hidden lg:block">
          <Sidebar
            onLogout={onLogout}
            activePage={activePage}
            onNavigate={setActivePage}
            user={user}
          />
        </div>

        <main className="min-w-0 flex-1">
          <Topbar activePage={activePage} />

          {activePage === "Overview" ? (
            <div className="space-y-7 p-5 sm:p-7 lg:p-8">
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
                onViewAll={() => setActivePage("All Tickets")}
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
            <Notifications />
          ) : activePage === "Reports" ? (
            <Reports />
          ) : activePage === "Analytics" ? (
            <Analytics />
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
                  onClick={() => setActivePage("Overview")}
                  className="mt-6 rounded-xl bg-[#087A45] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#066238]"
                >
                  Back to Overview
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default AdminDashboard;
