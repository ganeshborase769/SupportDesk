
import { useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import api from "../../services/api";

// Demo data - weekly analytics API available झाल्यावर connect करू
const weeklyData = [
  { day: "Mon", created: 42, resolved: 30 },
  { day: "Tue", created: 55, resolved: 38 },
  { day: "Wed", created: 48, resolved: 42 },
  { day: "Thu", created: 72, resolved: 50 },
  { day: "Fri", created: 65, resolved: 54 },
  { day: "Sat", created: 38, resolved: 32 },
  { day: "Sun", created: 52, resolved: 45 },
];

const statusConfig = [
  { name: "Open", key: "open", color: "#F5B82E" },
  { name: "In Progress", key: "in-progress", color: "#8B5CF6" },
  { name: "Resolved", key: "resolved", color: "#087A45" },
  { name: "Closed", key: "closed", color: "#64748B" },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="rounded-xl border border-slate-100 bg-white p-3 shadow-xl">
        <p className="mb-2 text-xs font-semibold text-slate-500">
          {label}
        </p>

        {payload.map((item) => (
          <p
            key={item.dataKey}
            className="text-sm font-semibold"
            style={{ color: item.color }}
          >
            {item.name}: {item.value}
          </p>
        ))}
      </div>
    );
  }

  return null;
};

function DashboardCharts() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/analytics");

        setAnalytics(response.data.data);
      } catch (err) {
        console.error("Analytics error:", err);
        setError(
          err.response?.data?.message ||
          "Unable to load ticket distribution."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const statusData = statusConfig.map((item) => ({
    ...item,
    value: analytics?.statusStats?.[item.key] ?? 0,
  }));

  const totalTickets = analytics?.totalTickets ?? 0;

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

      {/* Weekly Ticket Overview */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm xl:col-span-2">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-[#123B5D]">
              Ticket Overview
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              Sample weekly ticket creation and resolution
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#087A45]" />
              Created
            </span>

            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#F5B82E]" />
              Resolved
            </span>
          </div>
        </div>

        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={weeklyData}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient
                  id="createdGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#087A45" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#087A45" stopOpacity={0} />
                </linearGradient>

                <linearGradient
                  id="resolvedGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#F5B82E" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#F5B82E" stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="4 4"
                vertical={false}
                stroke="#E9EEF0"
              />

              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#94A3B8", fontSize: 12 }}
                dy={10}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#94A3B8", fontSize: 12 }}
              />

              <Tooltip content={<CustomTooltip />} />

              <Area
                type="monotone"
                dataKey="created"
                name="Created"
                stroke="#087A45"
                strokeWidth={3}
                fill="url(#createdGradient)"
              />

              <Area
                type="monotone"
                dataKey="resolved"
                name="Resolved"
                stroke="#F5B82E"
                strokeWidth={3}
                fill="url(#resolvedGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Live Ticket Distribution */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div>
          <h3 className="text-lg font-bold text-[#123B5D]">
            Ticket Distribution
          </h3>
          <p className="mt-1 text-sm text-slate-400">
            Tickets by current status
          </p>
        </div>

        {loading ? (
          <div className="flex h-[280px] items-center justify-center">
            <p className="text-sm font-medium text-slate-400">
              Loading analytics...
            </p>
          </div>
        ) : error ? (
          <div className="flex h-[280px] flex-col items-center justify-center gap-3 text-center">
            <p className="text-sm text-red-500">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="rounded-lg bg-[#087A45] px-4 py-2 text-sm font-semibold text-white"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            <div className="relative mt-4 h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={90}
                    paddingAngle={4}
                    stroke="none"
                  >
                    {statusData.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>

                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-[#123B5D]">
                  {totalTickets.toLocaleString()}
                </span>
                <span className="text-xs text-slate-400">
                  Total Tickets
                </span>
              </div>
            </div>

            <div className="mt-4 space-y-4">
              {statusData.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm text-slate-500">
                      {item.name}
                    </span>
                  </div>

                  <span className="text-sm font-bold text-[#123B5D]">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default DashboardCharts;
