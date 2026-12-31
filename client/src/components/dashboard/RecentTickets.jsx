
import { useEffect, useState } from "react";
import { ArrowUpRight, MoreHorizontal } from "lucide-react";
import api from "../../services/api";

const statusStyles = {
  open: "bg-amber-50 text-amber-700",
  "in-progress": "bg-blue-50 text-blue-700",
  resolved: "bg-green-50 text-green-700",
  closed: "bg-slate-100 text-slate-600",
};

const priorityStyles = {
  urgent: "text-red-600",
  high: "text-orange-600",
  medium: "text-blue-600",
  low: "text-slate-500",
};

const formatLabel = (value = "") =>
  value
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

const getInitials = (name = "Customer") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function RecentTickets({ onViewAll }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRecentTickets = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/tickets?page=1&limit=5");
        setTickets(response.data.tickets || []);
      } catch (err) {
        console.error("Recent Tickets Error:", err);
        setError(
          err.response?.data?.message ||
            "Unable to load recent tickets."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchRecentTickets();
  }, []);

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-6 py-5">
        <div>
          <h3 className="text-lg font-bold text-[#123B5D]">
            Recent Tickets
          </h3>
          <p className="mt-1 text-sm text-slate-400">
            Latest customer support requests
          </p>
        </div>

        <button
          type="button"
          onClick={onViewAll}
          className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-[#087A45] transition hover:border-[#087A45] hover:bg-green-50"
        >
          View All
          <ArrowUpRight size={16} />
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left">
          <thead className="bg-slate-50/80">
            <tr className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              <th className="px-6 py-4">Ticket Details</th>
              <th className="px-6 py-4">Customer</th>
              <th className="px-6 py-4">Category</th>
              <th className="px-6 py-4">Priority</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan="7" className="px-6 py-12 text-center text-sm text-slate-400">
                  Loading recent tickets...
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan="7" className="px-6 py-12 text-center text-sm text-red-500">
                  {error}
                </td>
              </tr>
            ) : tickets.length === 0 ? (
              <tr>
                <td colSpan="7" className="px-6 py-12 text-center text-sm text-slate-400">
                  No tickets found.
                </td>
              </tr>
            ) : (
              tickets.map((ticket) => {
                const customerName =
                  ticket.customer?.name || "Unknown Customer";

                return (
                  <tr
                    key={ticket._id}
                    className="transition hover:bg-slate-50/70"
                  >
                    <td className="px-6 py-4">
                      <p className="text-xs font-semibold text-[#087A45]">
                        {ticket.ticketNumber}
                      </p>
                      <p className="mt-1 max-w-[230px] truncate text-sm font-semibold text-[#123B5D]">
                        {ticket.subject}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-[#123B5D]">
                          {getInitials(customerName)}
                        </div>
                        <span className="whitespace-nowrap text-sm font-medium text-slate-600">
                          {customerName}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-500">
                      {formatLabel(ticket.category)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`text-sm font-semibold ${
                          priorityStyles[ticket.priority] || "text-slate-500"
                        }`}
                      >
                        {formatLabel(ticket.priority)}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
                          statusStyles[ticket.status] ||
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {formatLabel(ticket.status)}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-xs text-slate-500">
                      {formatDate(ticket.createdAt)}
                    </td>

                    <td className="px-6 py-4">
                      <button
                        type="button"
                        aria-label={`More actions for ${ticket.ticketNumber}`}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-[#123B5D]"
                      >
                        <MoreHorizontal size={19} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="border-t border-slate-100 px-6 py-4">
        <p className="text-xs text-slate-400">
          {loading
            ? "Loading tickets..."
            : `Showing ${tickets.length} of ${tickets.length} latest tickets`}
        </p>
      </div>
    </section>
  );
}

export default RecentTickets;
