
import { useEffect, useState } from "react";
import {
  Headset,
  LayoutDashboard,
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
  Menu,
  Search,
  ChevronRight,
  MessageSquare,
  TrendingUp,
  Activity,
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

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [mobileMenu, setMobileMenu] = useState(false);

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

      const updatedTicket = response.data.ticket || {
        ...selectedTicket,
        status: statusDraft,
      };

      setTickets((previous) =>
        previous.map((ticket) =>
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
        err.response?.data?.message ||
          "Unable to update ticket status."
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
    (ticket) =>
      ticket.status === "resolved" || ticket.status === "closed"
  ).length;

  const stats = [
    {
      title: "My Assigned Tickets",
      value: tickets.length,
      icon: Ticket,
      color: "text-[#087A45]",
      bg: "bg-[#E5F3EB]",
      note: "Total assigned requests",
    },
    {
      title: "Open Tickets",
      value: openTickets,
      icon: Clock3,
      color: "text-amber-600",
      bg: "bg-amber-50",
      note: "Waiting for action",
    },
    {
      title: "In Progress",
      value: inProgressTickets,
      icon: Activity,
      color: "text-blue-600",
      bg: "bg-blue-50",
      note: "Currently handling",
    },
    {
      title: "Resolved",
      value: resolvedTickets,
      icon: CheckCircle2,
      color: "text-green-600",
      bg: "bg-green-50",
      note: "Completed tickets",
    },
  ];

  const statusStyles = {
    open: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
    "in-progress": "bg-blue-50 text-blue-700 ring-1 ring-blue-200",
    resolved: "bg-green-50 text-green-700 ring-1 ring-green-200",
    closed: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
  };

  const priorityStyles = {
    low: "bg-slate-100 text-slate-600",
    medium: "bg-blue-50 text-blue-700",
    high: "bg-orange-50 text-orange-700",
    urgent: "bg-red-50 text-red-700",
  };

  const filteredTickets = tickets.filter((ticket) => {
    const query = search.toLowerCase();

    const matchesSearch =
      (ticket.subject || "").toLowerCase().includes(query) ||
      (ticket.ticketNumber || "").toLowerCase().includes(query) ||
      (ticket.customer?.name || "").toLowerCase().includes(query);

    const matchesStatus =
      statusFilter === "all" || ticket.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const initials = (user?.name || "Agent")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#F4F8F5] lg:flex">
      {mobileMenu && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col bg-[#123B5D] text-white transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          mobileMenu ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center gap-3 border-b border-white/10 px-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#087A45] shadow-lg">
            <Headset size={23} />
          </div>

          <div>
            <h1 className="text-xl font-bold">SupportDesk</h1>
            <p className="text-[10px] tracking-[2px] text-green-200">
              AGENT WORKSPACE
            </p>
          </div>
        </div>

        <div className="px-5 pt-8">
          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[2px] text-blue-300">
            Workspace
          </p>

          <nav className="space-y-2">
            <button
              onClick={() => {
                setMobileMenu(false);
                document.getElementById("agent-overview")?.scrollIntoView({
                  behavior: "smooth",
                });
              }}
              className="flex w-full items-center gap-3 rounded-xl bg-[#087A45] px-4 py-3 text-left text-sm font-semibold text-white shadow-lg"
            >
              <LayoutDashboard size={19} />
              Overview
            </button>

            <button
              onClick={() => {
                setMobileMenu(false);
                document.getElementById("agent-tickets")?.scrollIntoView({
                  behavior: "smooth",
                });
              }}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-blue-100 transition hover:bg-white/10"
            >
              <Ticket size={19} />
              My Assigned Tickets
              <span className="ml-auto rounded-lg bg-white/10 px-2 py-0.5 text-xs">
                {tickets.length}
              </span>
            </button>
          </nav>
        </div>

        <div className="px-5 pt-9">
          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[2px] text-blue-300">
            My Performance
          </p>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center gap-2">
              <TrendingUp size={18} className="text-[#F5B82E]" />
              <p className="text-sm font-semibold">Work Overview</p>
            </div>

            <div className="mt-4 flex items-center justify-between text-xs text-blue-200">
              <span>Resolved Tickets</span>
              <span className="font-bold text-white">
                {resolvedTickets}
              </span>
            </div>

            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-[#F5B82E]"
                style={{
                  width: `${
                    tickets.length
                      ? (resolvedTickets / tickets.length) * 100
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>
        </div>

        <div className="mt-auto p-5">
          <div className="mb-4 rounded-2xl border border-[#F5B82E]/20 bg-[#F5B82E]/10 p-4">
            <div className="flex items-center gap-2">
              <MessageSquare size={18} className="text-[#F5B82E]" />
              <p className="text-sm font-semibold">Customer First</p>
            </div>

            <p className="mt-2 text-xs leading-5 text-blue-200">
              Keep customers informed and resolve their issues on time.
            </p>
          </div>

          <div className="flex items-center gap-3 border-t border-white/10 pt-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#087A45] text-sm font-bold">
              {initials}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">
                {user?.name}
              </p>
              <p className="truncate text-xs text-blue-200">
                Support Agent
              </p>
            </div>

            <button
              onClick={onLogout}
              title="Logout"
              className="rounded-lg p-2 text-blue-200 transition hover:bg-red-500/20 hover:text-red-300"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-5 backdrop-blur sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenu(true)}
              className="rounded-xl border border-slate-200 p-2 text-[#123B5D] lg:hidden"
            >
              <Menu size={21} />
            </button>

            <div>
              <h2 className="text-lg font-bold text-[#123B5D] sm:text-xl">
                Agent Workspace
              </h2>
              <p className="hidden text-xs text-slate-500 sm:block">
                Manage your assigned support requests
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <div className="hidden items-center gap-2 rounded-xl bg-[#E5F3EB] px-3 py-2 text-xs font-medium text-[#087A45] sm:flex">
              <span className="h-2 w-2 rounded-full bg-[#087A45]" />
              Agent Active
            </div>

            <div className="flex items-center gap-3 border-l border-slate-200 pl-4">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-bold text-[#123B5D]">
                  {user?.name}
                </p>
                <p className="text-xs text-slate-500">Support Agent</p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E5F3EB] font-bold text-[#087A45]">
                {initials}
              </div>
            </div>
          </div>
        </header>

        <main
          id="agent-overview"
          className="mx-auto max-w-[1500px] space-y-7 p-5 sm:p-8"
        >
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#123B5D] to-[#087A45] p-6 text-white shadow-lg sm:p-8">
            <div className="relative z-10 max-w-2xl">
              <p className="text-sm font-medium text-[#F5B82E]">
                YOUR SUPPORT WORKSPACE
              </p>

              <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
                Welcome back, {user?.name || "Agent"}!
              </h2>

              <p className="mt-3 text-sm leading-6 text-blue-100">
                Your assigned tickets are waiting. Review customer
                requests, respond to conversations and keep everything
                moving.
              </p>

              <button
                onClick={() =>
                  document.getElementById("agent-tickets")?.scrollIntoView({
                    behavior: "smooth",
                  })
                }
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#123B5D] transition hover:bg-[#E5F3EB]"
              >
                View My Tickets
                <ChevronRight size={17} />
              </button>
            </div>

            <div className="pointer-events-none absolute -right-10 -top-16 h-64 w-64 rounded-full border-[35px] border-white/5" />
            <div className="pointer-events-none absolute -bottom-24 right-32 h-48 w-48 rounded-full bg-[#F5B82E]/10 blur-2xl" />
          </section>

          <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-500">
                      {stat.title}
                    </p>

                    <div className={`rounded-xl p-3 ${stat.bg}`}>
                      <Icon size={20} className={stat.color} />
                    </div>
                  </div>

                  <h3 className="mt-4 text-3xl font-bold text-[#123B5D]">
                    {stat.value}
                  </h3>

                  <p className="mt-2 text-xs text-slate-400">
                    {stat.note}
                  </p>
                </div>
              );
            })}
          </section>

          <section
            id="agent-tickets"
            className="scroll-mt-24 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#123B5D]">
                  My Assigned Tickets
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Review and manage your customer support requests.
                </p>
              </div>

              <button
                onClick={fetchTickets}
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh Tickets
              </button>
            </div>

            <div className="mb-5 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search ticket, customer or subject..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#087A45] focus:bg-white"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-[#087A45]"
              >
                <option value="all">All Status</option>
                <option value="open">Open</option>
                <option value="in-progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            {loading ? (
              <div className="py-16 text-center">
                <RefreshCw
                  size={28}
                  className="mx-auto animate-spin text-[#087A45]"
                />
                <p className="mt-3 text-sm text-slate-500">
                  Loading your tickets...
                </p>
              </div>
            ) : error ? (
              <div className="rounded-xl bg-red-50 p-5 text-center text-sm text-red-600">
                {error}
                <button
                  onClick={fetchTickets}
                  className="ml-2 font-bold underline"
                >
                  Try Again
                </button>
              </div>
            ) : filteredTickets.length === 0 ? (
              <div className="py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E5F3EB] text-[#087A45]">
                  <Ticket size={26} />
                </div>

                <h3 className="mt-4 font-bold text-[#123B5D]">
                  No tickets found
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  {tickets.length === 0
                    ? "You don't have any assigned tickets yet."
                    : "Try changing your search or status filter."}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                      <th className="rounded-l-xl px-4 py-4">Ticket</th>
                      <th className="px-4 py-4">Customer</th>
                      <th className="px-4 py-4">Priority</th>
                      <th className="px-4 py-4">Status</th>
                      <th className="px-4 py-4">Created</th>
                      <th className="rounded-r-xl px-4 py-4">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredTickets.map((ticket) => (
                      <tr
                        key={ticket._id}
                        onClick={() => handleOpenTicket(ticket)}
                        className="cursor-pointer border-b border-slate-50 transition hover:bg-[#E5F3EB]/50"
                      >
                        <td className="px-4 py-4">
                          <p className="font-bold text-[#123B5D]">
                            {ticket.ticketNumber}
                          </p>
                          <p className="mt-1 max-w-[220px] truncate text-sm text-slate-500">
                            {ticket.subject}
                          </p>
                        </td>

                        <td className="px-4 py-4 text-sm text-slate-600">
                          <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E5F3EB] text-xs font-bold text-[#087A45]">
                              {(ticket.customer?.name || "C")
                                .charAt(0)
                                .toUpperCase()}
                            </div>
                            {ticket.customer?.name || "N/A"}
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`rounded-lg px-2.5 py-1 text-xs font-semibold capitalize ${
                              priorityStyles[ticket.priority] ||
                              "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {ticket.priority || "medium"}
                          </span>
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
                          {ticket.createdAt
                            ? new Date(ticket.createdAt).toLocaleDateString(
                                "en-IN"
                              )
                            : "N/A"}
                        </td>

                        <td className="px-4 py-4">
                          <button
                            onClick={(event) => {
                              event.stopPropagation();
                              handleOpenTicket(ticket);
                            }}
                            className="rounded-lg bg-[#E5F3EB] px-3 py-2 text-xs font-bold text-[#087A45] transition hover:bg-[#D4EBDD]"
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
                  <span>
                    Showing {filteredTickets.length} of {tickets.length} tickets
                  </span>
                  <span>SupportDesk Agent Workspace</span>
                </div>
              </div>
            )}
          </section>
        </main>
      </div>

      {selectedTicket && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-5">
          <div className="max-h-[94vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4 sm:px-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#087A45]">
                  Agent Workspace / Ticket Details
                </p>

                <h2 className="mt-1 text-lg font-bold text-[#123B5D]">
                  {selectedTicket.ticketNumber}
                </h2>
              </div>

              <button
                onClick={handleCloseTicket}
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100"
                aria-label="Close ticket details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6 p-5 sm:p-6">
              <section>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-bold text-[#123B5D]">
                      {selectedTicket.subject}
                    </h3>

                    <p className="mt-2 text-xs text-slate-400">
                      Created{" "}
                      {selectedTicket.createdAt
                        ? new Date(selectedTicket.createdAt).toLocaleString(
                            "en-IN"
                          )
                        : "N/A"}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                      statusStyles[selectedTicket.status] || ""
                    }`}
                  >
                    {selectedTicket.status}
                  </span>
                </div>

                <p className="mt-4 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-7 text-slate-600">
                  {selectedTicket.description || "No description provided."}
                </p>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-100 bg-white p-4">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                      <User size={15} />
                      Customer Information
                    </div>

                    <p className="mt-3 font-bold text-[#123B5D]">
                      {selectedTicket.customer?.name || "N/A"}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      {selectedTicket.customer?.email || ""}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-100 bg-white p-4">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                      <Tag size={15} />
                      Category & Priority
                    </div>

                    <p className="mt-3 font-bold capitalize text-[#123B5D]">
                      {selectedTicket.category} / {selectedTicket.priority}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-100 bg-white p-4 sm:col-span-2">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                      <CalendarDays size={15} />
                      Ticket Created
                    </div>

                    <p className="mt-2 font-semibold text-[#123B5D]">
                      {selectedTicket.createdAt
                        ? new Date(selectedTicket.createdAt).toLocaleString(
                            "en-IN"
                          )
                        : "N/A"}
                    </p>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-[#087A45]/20 bg-[#E5F3EB]/50 p-5">
                <h3 className="font-bold text-[#123B5D]">
                  Update Ticket Status
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Keep the customer informed about the progress.
                </p>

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
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#087A45] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#066438] disabled:cursor-not-allowed disabled:opacity-50"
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

              <section>
                <h3 className="mb-4 flex items-center gap-2 font-bold text-[#123B5D]">
                  <MessageSquare size={19} className="text-[#087A45]" />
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
