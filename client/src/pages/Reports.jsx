
import { useEffect, useState } from "react";
import {
  BarChart3,
  CalendarDays,
  Download,
  RefreshCw,
  Ticket,
  CheckCircle2,
  Clock3,
  AlertCircle,
  Users,
  Filter,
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

const COLORS = ["#087A45", "#123B5D", "#F5B82E", "#8B5CF6", "#EF4444"];

const formatLabel = (value = "") =>
  value
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

const Reports = () => {
  const [report, setReport] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReport = async () => {
    try {
      setLoading(true);
      setError("");

      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const response = await api.get("/reports", { params });
      setReport(response.data.report);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load reports."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  const handleApplyFilter = () => {
    if (startDate && endDate && startDate > endDate) {
      setError("Start date cannot be after end date.");
      return;
    }
    fetchReport();
  };

  const handleReset = () => {
    setStartDate("");
    setEndDate("");
    setTimeout(() => {
      fetchReportWithoutDates();
    }, 0);
  };

  const fetchReportWithoutDates = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/reports");
      setReport(response.data.report);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load reports."
      );
    } finally {
      setLoading(false);
    }
  };

  const totalByStatus = report?.statusReport || [];
  const totalByPriority = report?.priorityReport || [];
  const totalByCategory = report?.categoryReport || [];
  const agentReport = report?.agentReport || [];

  const statusData = totalByStatus.map((item) => ({
    name: formatLabel(item._id),
    value: item.count,
  }));

  const priorityData = totalByPriority.map((item) => ({
    name: formatLabel(item._id),
    tickets: item.count,
  }));

  const categoryData = totalByCategory.map((item) => ({
    name: formatLabel(item._id),
    tickets: item.count,
  }));

  const downloadCSV = () => {
    if (!report) return;

    const rows = [
      ["SupportDesk Ticket Report"],
      ["Total Tickets", report.totalTickets],
      [],
      ["Status", "Tickets"],
      ...totalByStatus.map((item) => [formatLabel(item._id), item.count]),
      [],
      ["Priority", "Tickets"],
      ...totalByPriority.map((item) => [formatLabel(item._id), item.count]),
      [],
      ["Category", "Tickets"],
      ...totalByCategory.map((item) => [formatLabel(item._id), item.count]),
      [],
      ["Agent", "Total Tickets", "Resolved Tickets"],
      ...agentReport.map((item) => [
        item.agentName,
        item.totalTickets,
        item.resolvedTickets,
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "supportdesk-ticket-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const StatCard = ({ title, value, icon: Icon, color }) => (
    <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon size={19} />
        </div>
      </div>
      <h2 className="text-3xl font-bold text-slate-800 mt-4">{value}</h2>
    </div>
  );

  if (loading && !report) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <RefreshCw className="animate-spin text-green-700" size={28} />
        <span className="ml-3 text-slate-500">Loading reports...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 w-full min-w-0">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-green-700 text-sm font-semibold">
            <BarChart3 size={17} />
            ANALYTICS & REPORTS
          </div>
          <h1 className="text-2xl font-bold text-slate-800 mt-2">
            Ticket Reports
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Monitor ticket trends, priorities and agent performance.
          </p>
        </div>

        <button
          onClick={downloadCSV}
          disabled={!report}
          className="inline-flex items-center justify-center gap-2 bg-[#087A45] hover:bg-[#066638] disabled:opacity-50 text-white px-4 py-2.5 rounded-xl text-sm font-semibold"
        >
          <Download size={17} />
          Export CSV
        </button>
      </div>

      <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center gap-2 font-semibold text-slate-700 mb-4">
          <Filter size={18} />
          Filter Reports by Date
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-2">
              START DATE
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-green-100 focus:border-green-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-2">
              END DATE
            </label>
            <input
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-green-100 focus:border-green-600"
            />
          </div>

          <div className="flex items-end gap-2">
            <button
              onClick={handleApplyFilter}
              className="flex-1 bg-[#123B5D] hover:bg-[#0d2d48] text-white rounded-xl px-4 py-2.5 text-sm font-semibold"
            >
              Apply Filter
            </button>
            <button
              onClick={handleReset}
              className="border border-slate-200 hover:bg-slate-50 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-100 text-red-700 p-4 rounded-xl text-sm">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {report && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              title="Total Tickets"
              value={report.totalTickets}
              icon={Ticket}
              color="bg-blue-50 text-blue-700"
            />
            <StatCard
              title="Open Tickets"
              value={totalByStatus.find((x) => x._id === "open")?.count || 0}
              icon={Clock3}
              color="bg-amber-50 text-amber-700"
            />
            <StatCard
              title="Resolved Tickets"
              value={totalByStatus.find((x) => x._id === "resolved")?.count || 0}
              icon={CheckCircle2}
              color="bg-green-50 text-green-700"
            />
            <StatCard
              title="Active Agents"
              value={agentReport.filter((x) => x.agentName !== "Unassigned").length}
              icon={Users}
              color="bg-purple-50 text-purple-700"
            />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
              <h3 className="font-bold text-slate-800">Ticket Status Distribution</h3>
              <p className="text-xs text-slate-500 mt-1">Tickets grouped by status</p>
              {statusData.length ? (
                <div className="h-72 mt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={95}
                        paddingAngle={3}
                      >
                        {statusData.map((entry, index) => (
                          <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="text-sm text-slate-400 text-center py-24">No status data available.</p>
              )}
            </div>

            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
              <h3 className="font-bold text-slate-800">Tickets by Priority</h3>
              <p className="text-xs text-slate-500 mt-1">Priority-wise ticket count</p>
              <div className="h-72 mt-4">
                {priorityData.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={priorityData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="tickets" fill="#087A45" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-sm text-slate-400 text-center py-24">No priority data available.</p>
                )}
              </div>
            </div>

            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
              <h3 className="font-bold text-slate-800">Tickets by Category</h3>
              <p className="text-xs text-slate-500 mt-1">Category-wise ticket count</p>
              <div className="h-72 mt-4">
                {categoryData.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="tickets" fill="#123B5D" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-sm text-slate-400 text-center py-24">No category data available.</p>
                )}
              </div>
            </div>

            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
              <h3 className="font-bold text-slate-800">Agent Performance</h3>
              <p className="text-xs text-slate-500 mt-1">Assigned ticket and resolution overview</p>

              {agentReport.length ? (
                <div className="overflow-x-auto mt-4">
                  <table className="w-full text-sm text-left">
                    <thead>
                      <tr className="text-xs text-slate-500 border-b border-slate-100">
                        <th className="py-3 pr-3">AGENT</th>
                        <th className="py-3 px-2">TOTAL</th>
                        <th className="py-3 px-2">RESOLVED</th>
                        <th className="py-3 pl-2">RATE</th>
                      </tr>
                    </thead>
                    <tbody>
                      {agentReport.map((agent, index) => {
                        const rate = agent.totalTickets
                          ? Math.round((agent.resolvedTickets / agent.totalTickets) * 100)
                          : 0;

                        return (
                          <tr key={`${agent.agentName}-${index}`} className="border-b border-slate-50">
                            <td className="py-3 pr-3 font-semibold text-slate-700">
                              {agent.agentName}
                            </td>
                            <td className="py-3 px-2">{agent.totalTickets}</td>
                            <td className="py-3 px-2">{agent.resolvedTickets}</td>
                            <td className="py-3 pl-2">
                              <span className="font-semibold text-green-700">{rate}%</span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm text-slate-400 text-center py-24">No agent data available.</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Reports;
