
import { useEffect, useState } from "react";
import {
  Ticket,
  Clock3,
  CheckCircle2,
  Plus,
  LogOut,
  RefreshCw,
  X,
  MessageSquare,
  CalendarDays,
  AlertCircle,
  Send,
} from "lucide-react";

import api from "../../services/api";
import TicketConversation from "../../components/dashboard/TicketConversation";

function CustomerDashboard({ user, onLogout }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);

  const [formData, setFormData] = useState({
    subject: "",
    description: "",
    category: "technical",
    priority: "medium",
  });

  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [createSuccess, setCreateSuccess] = useState("");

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
        err.response?.data?.message || "Failed to load your tickets."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCreateTicket = async (event) => {
    event.preventDefault();

    try {
      setCreating(true);
      setCreateError("");

      const response = await api.post("/tickets", formData);

      if (response.data.ticket) {
        setTickets((previous) => [
          response.data.ticket,
          ...previous,
        ]);
      }

      setCreateSuccess("Your support ticket has been created successfully!");

      setFormData({
        subject: "",
        description: "",
        category: "technical",
        priority: "medium",
      });

      setShowCreateModal(false);
      setCreateSuccess("");
    } catch (err) {
      setCreateError(
        err.response?.data?.message || "Unable to create ticket."
      );
    } finally {
      setCreating(false);
    }
  };

  const openTickets = tickets.filter(
    (ticket) => ticket.status === "open"
  ).length;

  const inProgressTickets = tickets.filter(
    (ticket) => ticket.status === "in-progress"
  ).length;

  const resolvedTickets = tickets.filter(
    (ticket) =>
      ticket.status === "resolved" || ticket.status === "closed"
  ).length;

  const stats = [
    {
      title: "Total Tickets",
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
      icon: MessageSquare,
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

  const priorityStyles = {
    low: "bg-slate-100 text-slate-600",
    medium: "bg-blue-50 text-blue-700",
    high: "bg-orange-50 text-orange-700",
    urgent: "bg-red-50 text-red-700",
  };

  return (
    <div className="min-h-screen bg-[#F4F8F5]">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-5">
        <div>
          <h1 className="text-2xl font-bold text-[#123B5D]">
            Customer Dashboard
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
        {/* Welcome Section */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#123B5D] p-6 text-white shadow-sm">
          <div>
            <h2 className="text-xl font-bold">
              How can we help you today?
            </h2>
            <p className="mt-2 text-sm text-blue-100">
              Create a support ticket and our team will assist you.
            </p>
          </div>

          <button
            onClick={() => {
              setCreateError("");
              setShowCreateModal(true);
            }}
            className="flex items-center gap-2 rounded-xl bg-[#F5B82E] px-5 py-3 text-sm font-bold text-[#123B5D] hover:bg-amber-400"
          >
            <Plus size={18} />
            Create Ticket
          </button>
        </section>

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

        {/* My Tickets */}
        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#123B5D]">
                My Support Tickets
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Track and manage your support requests.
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
              Loading your tickets...
            </p>
          ) : error ? (
            <p className="py-10 text-center text-red-500">{error}</p>
          ) : tickets.length === 0 ? (
            <div className="py-12 text-center">
              <Ticket
                size={42}
                className="mx-auto text-slate-300"
              />
              <h3 className="mt-4 font-semibold text-[#123B5D]">
                No tickets yet
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Create your first support ticket to get started.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">
                <thead>
                  <tr className="border-b border-slate-100 text-xs uppercase text-slate-500">
                    <th className="px-4 py-3">Ticket</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Created</th>
                  </tr>
                </thead>

                <tbody>
                  {tickets.map((ticket) => (
                    <tr
                      key={ticket._id}
                      onClick={() => setSelectedTicket(ticket)}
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

                      <td className="px-4 py-4 text-sm capitalize text-slate-600">
                        {ticket.category}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                            priorityStyles[ticket.priority] || ""
                          }`}
                        >
                          {ticket.priority}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            statusStyles[ticket.status] || ""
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

      {/* Create Ticket Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-[#123B5D]">
                  Create Support Ticket
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Describe your issue to get help.
                </p>
              </div>

              <button
                onClick={() => setShowCreateModal(false)}
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-5 p-6">
              {createError && (
                <p className="flex items-center gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-600">
                  <AlertCircle size={17} />
                  {createError}
                </p>
              )}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Ticket Subject *
                </label>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleInputChange}
                  required
                  placeholder="Example: Unable to login to my account"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#087A45]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                  rows={4}
                  placeholder="Explain your issue in detail..."
                  className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#087A45]"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Category
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#087A45]"
                  >
                    <option value="technical">Technical</option>
                    <option value="billing">Billing</option>
                    <option value="account">Account</option>
                    <option value="general">General</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Priority
                  </label>
                  <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleInputChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#087A45]"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={creating}
                  className="flex items-center gap-2 rounded-xl bg-[#087A45] px-5 py-3 text-sm font-semibold text-white hover:bg-[#066438] disabled:opacity-50"
                >
                  <Send size={16} />
                  {creating ? "Creating..." : "Submit Ticket"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Ticket Details Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#087A45]">
                  Ticket Details
                </p>
                <h2 className="mt-1 font-bold text-[#123B5D]">
                  {selectedTicket.ticketNumber}
                </h2>
              </div>

              <button
                onClick={() => setSelectedTicket(null)}
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6 p-6">
              <section>
                <h3 className="text-xl font-bold text-[#123B5D]">
                  {selectedTicket.subject}
                </h3>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                  {selectedTicket.description || "No description provided."}
                </p>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs text-slate-500">Category</p>
                    <p className="mt-2 font-semibold capitalize text-[#123B5D]">
                      {selectedTicket.category}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs text-slate-500">Priority</p>
                    <p className="mt-2 font-semibold capitalize text-[#123B5D]">
                      {selectedTicket.priority}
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

export default CustomerDashboard;
