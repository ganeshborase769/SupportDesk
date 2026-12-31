
import { useEffect, useState } from "react";
import {
  BarChart3,
  Ticket,
  CheckCircle2,
  Clock3,
  Users,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import api from "../services/api";

const COLORS = ["#087A45", "#123B5D", "#F5B82E", "#8B5CF6"];

const statusConfig = [
  { key: "open", label: "Open", color: "#F5B82E" },
  { key: "in-progress", label: "In Progress", color: "#8B5CF6" },
  { key: "resolved", label: "Resolved", color: "#087A45" },
  { key: "closed", label: "Closed", color: "#64748B" },
];

const priorityConfig = [
  { key: "low", label: "Low" },
  { key: "medium", label: "Medium" },
  { key: "high", label: "High" },
  { key: "urgent", label: "Urgent" },
];

function StatCard({ title, value, icon: Icon, color, subtitle }) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${color}`}>
          <Icon size={20} />
        </div>
      </div>
      <h2 className="mt-4 text-3xl font-bold text-[#123B5D]">{value}</h2>
      <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
    </div>
  );
}

export default function Analytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/analytics");
      setAnalytics(response.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load analytics."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center gap-3 text-slate-500">
        <RefreshCw size={24} className="animate-spin text-[#087A45]" />
        Loading analytics...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
        <AlertCircle className="mx-auto text-red-500" size={28} />
        <p className="mt-3 text-sm text-red-700">{error}</p>
        <button
          onClick={fetchAnalytics}
          className="mt-4 rounded-xl bg-[#087A45] px-5 py-2 text-sm font-semibold text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  const total = analytics?.totalTickets || 0;
  const statuses = analytics?.statusStats || {};
  const priorities = analytics?.priorityStats || {};
  const agents = analytics?.agentWorkload || [];

  const resolved = statuses.resolved || 0;
  const resolutionRate = total
    ? Math.round((resolved / total) * 100)
    : 0;

  const statusData = statusConfig.map((item) => ({
    name: item.label,
    value: statuses[item.key] || 0,
    color: item.color,
  }));

  const priorityData = priorityConfig.map((item) => ({
    name: item.label,
    tickets: priorities[item.key] || 0,
  }));

  return (
    <div className="w-full min-w-0 space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-[#087A45]">
            <BarChart3 size={18} />
            BUSINESS INSIGHTS
          </div>
          <h1 className="mt-2 text-2xl font-bold text-[#123B5D]">
            Analytics Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Real-time insights from your SupportDesk tickets.
          </p>
        </div>

        <button
          onClick={fetchAnalytics}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Tickets"
          value={total}
          icon={Ticket}
          color="bg-blue-50 text-blue-700"
          subtitle="All registered tickets"
        />
        <StatCard
          title="Open Tickets"
          value={statuses.open || 0}
          icon={Clock3}
          color="bg-amber-50 text-amber-700"
          subtitle="Awaiting resolution"
        />
        <StatCard
          title="Resolved Tickets"
          value={resolved}
          icon={CheckCircle2}
          color="bg-green-50 text-green-700"
          subtitle="Successfully resolved"
        />
        <StatCard
          title="Resolution Rate"
          value={`${resolutionRate}%`}
          icon={BarChart3}
          color="bg-purple-50 text-purple-700"
          subtitle="Resolved / Total tickets"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <h3 className="font-bold text-[#123B5D]">
            Ticket Status Distribution
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Current ticket status breakdown
          </p>

          <div className="mt-4 h-72">
            {total > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={3}
                  >
                    {statusData.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="pt-24 text-center text-sm text-slate-400">
                No ticket data available.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <h3 className="font-bold text-[#123B5D]">
            Tickets by Priority
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Distribution of ticket priorities
          </p>

          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priorityData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar
                  dataKey="tickets"
                  name="Tickets"
                  fill="#087A45"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Agent Workload */}
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="mb-5">
          <h3 className="font-bold text-[#123B5D]">
            Agent Workload
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Ticket distribution and resolution by agent
          </p>
        </div>

        {agents.length > 0 ? (
          <>
            <div className="mb-6 h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={agents}
                  margin={{ top: 10, right: 10, left: 0, bottom: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12 }}
                    interval={0}
                  />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="openTickets" name="Open" fill="#F5B82E" />
                  <Bar dataKey="inProgressTickets" name="In Progress" fill="#8B5CF6" />
                  <Bar dataKey="resolvedTickets" name="Resolved" fill="#087A45" />
                  <Bar dataKey="closedTickets" name="Closed" fill="#64748B" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs text-slate-500">
                    <th className="py-3">AGENT</th>
                    <th className="py-3">TOTAL</th>
                    <th className="py-3">OPEN</th>
                    <th className="py-3">IN PROGRESS</th>
                    <th className="py-3">RESOLVED</th>
                    <th className="py-3">CLOSED</th>
                  </tr>
                </thead>
                <tbody>
                  {agents.map((agent) => (
                    <tr
                      key={agent.agentId}
                      className="border-b border-slate-50"
                    >
                      <td className="py-4 font-semibold text-[#123B5D]">
                        {agent.name}
                      </td>
                      <td className="py-4 font-semibold">{agent.totalTickets}</td>
                      <td className="py-4">{agent.openTickets}</td>
                      <td className="py-4">{agent.inProgressTickets}</td>
                      <td className="py-4 text-green-700">{agent.resolvedTickets}</td>
                      <td className="py-4">{agent.closedTickets}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <p className="py-12 text-center text-sm text-slate-400">
            No assigned agent workload available.
          </p>
        )}
      </div>
    </div>
  );
}
