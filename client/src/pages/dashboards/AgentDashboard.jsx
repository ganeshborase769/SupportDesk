
import { useEffect, useState } from "react";
import {
  Headset,
  Ticket,
  Clock3,
  CheckCircle2,
  LogOut,
  RefreshCw,
  X,
  CalendarDays,
  User,
  Tag,
  Save,
  AlertCircle,
} from "lucide-react";

import api from "../../services/api";
import TicketConversation from "../../components/dashboard/TicketConversation";

function AgentDashboard({ user, onLogout }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedTicket, setSelectedTicket] = useState(null);
  const [statusDraft, setStatusDraft] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [statusError, setStatusError] = useState("");

  const fetchTickets = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/tickets", {
        params: { page: 1, limit: 100 },
      });

      setTickets(response.data.tickets || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load tickets."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleOpenTicket = (ticket) => {
    setSelectedTicket(ticket);
    setStatusDraft(ticket.status);
    setStatusMessage("");
    setStatusError("");
  };

  const handleCloseTicket = () => {
    setSelectedTicket(null);
    setStatusMessage("");
    setStatusError("");
  };

  const handleStatusUpdate = async () => {
    if (!selectedTicket || statusDraft === selectedTicket.status) {
      return;
    }

    try {
      setUpdatingStatus(true);
      setStatusMessage("");
      setStatusError("");

      const response = await api.patch(
        `/tickets/${selectedTicket._id}/status`,
        { status: statusDraft }
      );

      const updatedTicket =
        response.data.ticket || {
          ...selectedTicket,
          status: statusDraft,
        };

      setTickets((previousTickets) =>
        previousTickets.map((ticket) =>
          ticket._id === selectedTicket._id
            ? { ...ticket, ...updatedTicket }
            : ticket
        )
      );

      setSelectedTicket((previous) => ({
        ...previous,
        ...updatedTicket,
      }));

      setStatusMessage("Ticket status updated successfully.");
    } catch (err) {
      setStatusError(
        err.response?.data?.message || "Unable to update ticket status."
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  const openTickets = tickets.filter(
    (ticket) => ticket.status === "open"
  ).length;

  const inProgressTickets = tickets.filter(
    (ticket) => ticket.status === "in-progress"
  ).length;

  const resolvedTickets = tickets.filter(
    (ticket) => ticket.status === "resolved"
  ).length;

  const stats = [
    {
      title: "My Tickets",
      value: tickets.length,
      icon: Ticket,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Open",
      value: openTickets,
      icon: Clock3,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      title: "In Progress",
      value: inProgressTickets,
      icon: Headset,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
    },
    {
      title: "Resolved",
      value: resolvedTickets,
      icon: CheckCircle2,
      color: "text-green-600",
      bg: "bg-green-50",
    },
  ];

  const statusStyles = {
    open: "bg-amber-50 text-amber-700",
    "in-progress": "bg-blue-50 text-blue-700",
    resolved: "bg-green-50 text-green-700",
    closed: "bg-slate-100 text-slate-600",
  };

  return (
    <div className="min-h-screen bg-[#F4F8F5]">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-5">
        <div>
          <h1 className="text-2xl font-bold text-[#123B5D]">
            Agent Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Welcome back, {user.name}
          </p>
        </div>

        <button
          onClick={onLogout}
          className="flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
        >
          <LogOut size={17} />
          Logout
        </button>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 p-6">
        {/* Statistics */}
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>
                  <div className={`rounded-xl p-3 ${stat.bg}`}>
                    <Icon size={20} className={stat.color} />
                  </div>
                </div>

                <h2 className="mt-4 text-3xl font-bold text-[#123B5D]">
                  {stat.value}
                </h2>
              </div>
            );
          })}
        </section>

        {/* Assigned Tickets */}
        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#123B5D]">
                Assigned Tickets
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Click a ticket to view details and manage it.
              </p>
            </div>

            <button
              onClick={fetchTickets}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          {loading ? (
            <p className="py-10 text-center text-slate-500">
              Loading tickets...
            </p>
          ) : error ? (
            <p className="py-10 text-center text-red-500">{error}</p>
          ) : tickets.length === 0 ? (
            <p className="py-10 text-center text-slate-500">
              No assigned tickets found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left">
                <thead>
                  <tr className="border-b border-slate-100 text-xs uppercase text-slate-500">
                    <th className="px-4 py-3">Ticket</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Created</th>
                  </tr>
                </thead>

                <tbody>
                  {tickets.map((ticket) => (
                    <tr
                      key={ticket._id}
                      onClick={() => handleOpenTicket(ticket)}
                      className="cursor-pointer border-b border-slate-50 hover:bg-slate-50"
                    >
                      <td className="px-4 py-4">
                        <p className="font-semibold text-[#123B5D]">
                          {ticket.ticketNumber}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {ticket.subject}
                        </p>
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        {ticket.customer?.name || "N/A"}
                      </td>

                      <td className="px-4 py-4 text-sm capitalize text-slate-600">
                        {ticket.priority}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            statusStyles[ticket.status] ||
                            "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {ticket.status}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-500">
                        {new Date(ticket.createdAt).toLocaleDateString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* Ticket Details Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#087A45]">
                  Ticket Details
                </p>
                <h2 className="mt-1 text-lg font-bold text-[#123B5D]">
                  {selectedTicket.ticketNumber}
                </h2>
              </div>

              <button
                onClick={handleCloseTicket}
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close ticket details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6 p-6">
              {/* Details */}
              <section>
                <h3 className="text-xl font-bold text-[#123B5D]">
                  {selectedTicket.subject}
                </h3>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                  {selectedTicket.description || "No description provided."}
                </p>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <User size={15} />
                      Customer
                    </div>
                    <p className="mt-2 font-semibold text-[#123B5D]">
                      {selectedTicket.customer?.name || "N/A"}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {selectedTicket.customer?.email || ""}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Tag size={15} />
                      Category & Priority
                    </div>
                    <p className="mt-2 font-semibold capitalize text-[#123B5D]">
                      {selectedTicket.category} / {selectedTicket.priority}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <CalendarDays size={15} />
                      Created Date
                    </div>
                    <p className="mt-2 font-semibold text-[#123B5D]">
                      {new Date(selectedTicket.createdAt).toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs text-slate-500">Current Status</p>
                    <span
                      className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                        statusStyles[selectedTicket.status] || ""
                      }`}
                    >
                      {selectedTicket.status}
                    </span>
                  </div>
                </div>
              </section>

              {/* Status Update */}
              <section className="rounded-xl border border-slate-200 p-5">
                <h3 className="font-bold text-[#123B5D]">
                  Update Ticket Status
                </h3>

                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                  <select
                    value={statusDraft}
                    onChange={(event) => setStatusDraft(event.target.value)}
                    className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#087A45]"
                  >
                    <option value="open">Open</option>
                    <option value="in-progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>

                  <button
                    onClick={handleStatusUpdate}
                    disabled={
                      updatingStatus ||
                      statusDraft === selectedTicket.status
                    }
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#087A45] px-5 py-3 text-sm font-semibold text-white hover:bg-[#066438] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Save size={16} />
                    {updatingStatus ? "Updating..." : "Save Status"}
                  </button>
                </div>

                {statusMessage && (
                  <p className="mt-3 flex items-center gap-2 text-sm text-green-600">
                    <CheckCircle2 size={16} />
                    {statusMessage}
                  </p>
                )}

                {statusError && (
                  <p className="mt-3 flex items-center gap-2 text-sm text-red-600">
                    <AlertCircle size={16} />
                    {statusError}
                  </p>
                )}
              </section>

              {/* Conversation */}
              <section>
                <h3 className="mb-4 font-bold text-[#123B5D]">
                  Ticket Conversation
                </h3>

                <TicketConversation ticketId={selectedTicket._id} />
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AgentDashboard;
