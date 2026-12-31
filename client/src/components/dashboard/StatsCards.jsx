
import { useEffect, useState } from "react";
import {
  Ticket,
  Clock3,
  LoaderCircle,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import api from "../../services/api";

function StatsCards() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await api.get("/analytics");

        setAnalytics(response.data.data);
      } catch (err) {
        console.error("Analytics fetch error:", err);
        setError(
          err.response?.data?.message || "Unable to load analytics"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const stats = [
    {
      title: "Total Tickets",
      value: analytics?.totalTickets ?? 0,
      change: null,
      description: "All support tickets",
      icon: Ticket,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
      trend: "up",
    },
    {
      title: "Open Tickets",
      value: analytics?.statusStats?.open ?? 0,
      change: null,
      description: "Awaiting response",
      icon: Clock3,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      trend: "up",
    },
    {
      title: "In Progress",
      value: analytics?.statusStats?.["in-progress"] ?? 0,
      change: null,
      description: "Currently being handled",
      icon: LoaderCircle,
      iconBg: "bg-purple-50",
      iconColor: "text-purple-600",
      trend: "down",
    },
    {
      title: "Resolved Tickets",
      value: analytics?.statusStats?.resolved ?? 0,
      change: null,
      description: "Successfully resolved",
      icon: CheckCircle2,
      iconBg: "bg-green-50",
      iconColor: "text-[#087A45]",
      trend: "up",
    },
  ];

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Loading dashboard statistics...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-600">
        {error}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((item) => {
        const Icon = item.icon;
        const TrendIcon =
          item.trend === "up" ? TrendingUp : TrendingDown;

        return (
          <div
            key={item.title}
            className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-xl hover:shadow-slate-200/50"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  {item.title}
                </p>

                <h3 className="mt-3 text-3xl font-bold tracking-tight text-[#123B5D]">
                  {Number(item.value).toLocaleString("en-IN")}
                </h3>
              </div>

              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.iconBg} ${item.iconColor} transition group-hover:scale-110`}
              >
                <Icon size={23} strokeWidth={2} />
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-1 text-xs font-semibold text-green-700">
                <TrendIcon size={13} />
                Live
              </span>

              <span className="text-xs text-slate-400">
                {item.description}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default StatsCards;
