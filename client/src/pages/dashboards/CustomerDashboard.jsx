
import { useEffect, useState } from "react";
import {
  Headset,
  LayoutDashboard,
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
  Search,
  LifeBuoy,
  Menu,
  ChevronRight,
  ArrowUpRight,
  CircleHelp,
  Bell,
} from "lucide-react";

import api from "../../services/api";
import TicketConversation from "../../components/dashboard/TicketConversation";
import CustomerSupport from "./CustomerSupport";

function CustomerDashboard({ user, onLogout }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");
  const [search, setSearch] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);

  const [formData, setFormData] = useState({
    subject: "",
    description: "",
    category: "technical",
    priority: "medium",
  });

  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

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
  const fetchNotifications = async () => {
    try {
      const response = await api.get("/notifications", {
        params: { page: 1, limit: 10 },
      });

      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unreadCount || 0);
    } catch (err) {
      console.error("Failed to load notifications:", err);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await api.patch(`/notifications/${notificationId}/read`);

      await fetchNotifications();
    } catch (err) {
      console.error("Failed to mark notification as read:", err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await api.patch("/notifications/read-all");

      await fetchNotifications();
    } catch (err) {
      console.error("Failed to mark all notifications as read:", err);
    }
  };
  useEffect(() => {
    fetchTickets();
    fetchNotifications();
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
      } else {
        await fetchTickets();
      }

      setFormData({
        subject: "",
        description: "",
        category: "technical",
        priority: "medium",
      });

      setShowCreateModal(false);
      setSuccessMessage(
        "Your support ticket has been created successfully!"
      );

      setTimeout(() => setSuccessMessage(""), 4000);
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

  const filteredTickets = tickets.filter((ticket) => {
    const query = search.toLowerCase();

    return (
      (ticket.subject || "").toLowerCase().includes(query) ||
      (ticket.ticketNumber || "").toLowerCase().includes(query) ||
      (ticket.category || "").toLowerCase().includes(query)
    );
  });

  const stats = [
    {
      title: "Total Tickets",
      value: tickets.length,
      icon: Ticket,
      color: "text-blue-600",
      bg: "bg-blue-50",
      note: "All your requests",
    },
    {
      title: "Open Tickets",
      value: openTickets,
      icon: Clock3,
      color: "text-amber-600",
      bg: "bg-amber-50",
      note: "Waiting for support",
    },
    {
      title: "In Progress",
      value: inProgressTickets,
      icon: MessageSquare,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
      note: "Being handled",
    },
    {
      title: "Resolved",
      value: resolvedTickets,
      icon: CheckCircle2,
      color: "text-green-600",
      bg: "bg-green-50",
      note: "Successfully completed",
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

  const scrollToSection = (section) => {
    setActiveSection(section);
    setMobileMenu(false);

    document.getElementById(section)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const openCustomerSupport = () => {
    setActiveSection("customer-support");
    setMobileMenu(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const initials = (user?.name || "Customer")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#F4F8F5] lg:flex">

      {/* Mobile Overlay */}
      {mobileMenu && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={() => setMobileMenu(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col bg-[#123B5D] text-white transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${mobileMenu ? "translate-x-0" : "-translate-x-full"
          }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#087A45]">
              <Headset size={23} />
            </div>

            <div>
              <h1 className="text-xl font-bold">SupportDesk</h1>
              <p className="text-[10px] tracking-widest text-blue-200">
                CUSTOMER PORTAL
              </p>
            </div>
          </div>

          <button
            onClick={() => setMobileMenu(false)}
            className="rounded-lg p-2 text-blue-200 hover:bg-white/10 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-5 pt-8">
          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[2px] text-blue-300">
            Workspace
          </p>

          <nav className="space-y-2">
            <button
              onClick={() => scrollToSection("overview")}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${activeSection === "overview"
                ? "bg-[#087A45] text-white shadow-lg"
                : "text-blue-100 hover:bg-white/10"
                }`}
            >
              <LayoutDashboard size={19} />
              Overview
            </button>

            <button
              onClick={() => scrollToSection("my-tickets")}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${activeSection === "my-tickets"
                ? "bg-[#087A45] text-white shadow-lg"
                : "text-blue-100 hover:bg-white/10"
                }`}
            >
              <Ticket size={19} />
              My Tickets

              <span className="ml-auto rounded-lg bg-white/10 px-2 py-0.5 text-xs">
                {tickets.length}
              </span>
            </button>
          </nav>
        </div>

        <div className="px-5 pt-9">
          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[2px] text-blue-300">
            Support
          </p>

          <button
            onClick={() => {
              setCreateError("");
              setShowCreateModal(true);
              setMobileMenu(false);
            }}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-blue-100 transition hover:bg-white/10"
          >
            <Plus size={19} />
            Create New Ticket
          </button>

          <button
            onClick={openCustomerSupport}
            className={`mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${activeSection === "customer-support"
              ? "bg-[#087A45] text-white shadow-lg"
              : "text-blue-100 hover:bg-white/10"
              }`}
          >
            <LifeBuoy size={19} />
            Customer Support
          </button>
        </div>

        <div className="mt-auto p-5">
          <div className="mb-4 rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center gap-2">
              <CircleHelp size={19} className="text-[#F5B82E]" />
              <p className="text-sm font-semibold">Need assistance?</p>
            </div>

            <p className="mt-2 text-xs leading-5 text-blue-200">
              Create a ticket and our support team will help you.
            </p>

            <button
              onClick={() => {
                setShowCreateModal(true);
                setCreateError("");
                setMobileMenu(false);
              }}
              className="mt-3 flex items-center gap-2 text-xs font-bold text-[#F5B82E] hover:text-white"
            >
              Get Support <ArrowUpRight size={14} />
            </button>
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
                Customer Account
              </p>
            </div>

            <button
              onClick={onLogout}
              title="Logout"
              className="rounded-lg p-2 text-blue-200 hover:bg-red-500/20 hover:text-red-300"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="min-w-0 flex-1">

        {/* Topbar */}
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
                Customer Portal
              </h2>
              <p className="hidden text-xs text-slate-500 sm:block">
                Manage your support requests
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications((prev) => !prev)}
                className="relative rounded-xl border border-slate-200 p-2.5 text-[#123B5D] transition hover:bg-slate-50"
                title="Notifications"
              >
                <Bell size={20} />

                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="fixed left-3 right-3 top-[76px] z-[100] mx-auto w-auto max-w-[380px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:absolute sm:left-auto sm:right-0 sm:top-12 sm:w-[380px]">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 p-4">
                    <div className="min-w-0">
                      <h3 className="font-bold text-[#123B5D]">Notifications</h3>
                      <p className="text-xs text-slate-500">
                        {unreadCount} unread notifications
                      </p>
                    </div>

                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllAsRead}
                        className="shrink-0 text-xs font-semibold text-[#087A45] hover:underline"
                      >
                        Mark all as read
                      </button>
                    )}
                  </div>

                  <div className="max-h-[65vh] overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center">
                        <Bell size={28} className="mx-auto text-slate-300" />
                        <p className="mt-2 text-sm font-semibold text-slate-600">
                          No notifications yet
                        </p>
                      </div>
                    ) : (
                      notifications.map((notification) => (
                        <button
                          key={notification._id}
                          onClick={() => {
                            if (!notification.isRead) {
                              handleMarkAsRead(notification._id);
                            }
                          }}
                          className={`flex w-full gap-3 border-b border-slate-100 p-4 text-left transition hover:bg-slate-50 ${!notification.isRead ? "bg-green-50/50" : "bg-white"
                            }`}
                        >
                          <span
                            className={`mt-1 h-2 w-2 shrink-0 rounded-full ${!notification.isRead
                                ? "bg-[#087A45]"
                                : "bg-slate-200"
                              }`}
                          />

                          <div className="min-w-0 flex-1">
                            <p className="break-words text-sm font-semibold text-[#123B5D]">
                              {notification.title || "SupportDesk Notification"}
                            </p>

                            <p className="mt-1 break-words text-xs leading-5 text-slate-500">
                              {notification.message || "You have a new update."}
                            </p>

                            <p className="mt-2 text-[10px] text-slate-400">
                              {notification.createdAt
                                ? new Date(notification.createdAt).toLocaleString("en-IN")
                                : ""}
                            </p>
                          </div>

                          {!notification.isRead && (
                            <span className="mt-1 shrink-0 text-[10px] font-bold text-[#087A45]">
                              NEW
                            </span>
                          )}
                        </button>
                      ))
                    )}
                  </div>

                  <div className="border-t border-slate-100 p-3 text-center">
                    <button
                      onClick={fetchNotifications}
                      className="text-xs font-semibold text-[#087A45] hover:underline"
                    >
                      Refresh Notifications
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="hidden items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-500 sm:flex">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              Account Active
            </div>

            <div className="flex items-center gap-3 border-l border-slate-200 pl-4">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-bold text-[#123B5D]">
                  {user?.name}
                </p>
                <p className="text-xs text-slate-500">Customer</p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E5F3EB] font-bold text-[#087A45]">
                {initials}
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1500px] space-y-7 p-5 sm:p-8">

          {/* Success Message */}
          {successMessage && (
            <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
              <CheckCircle2 size={19} />
              {successMessage}

              <button
                onClick={() => setSuccessMessage("")}
                className="ml-auto"
              >
                <X size={18} />
              </button>
            </div>
          )}

          {/* Customer Support Page */}
          {activeSection === "customer-support" ? (
            <CustomerSupport />
          ) : (
            <>

              {/* Welcome Hero */}
              <section
                id="overview"
                className="relative scroll-mt-24 overflow-hidden rounded-3xl bg-[#123B5D] p-7 text-white shadow-xl sm:p-9"
              >
                <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full border-[45px] border-white/5" />
                <div className="absolute -bottom-32 right-40 h-64 w-64 rounded-full bg-[#087A45]/30 blur-3xl" />

                <div className="relative z-10 flex flex-col justify-between gap-7 lg:flex-row lg:items-center">
                  <div className="max-w-xl">
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-blue-100">
                      <span className="h-2 w-2 rounded-full bg-[#F5B82E]" />
                      CUSTOMER DASHBOARD
                    </div>

                    <h1 className="text-3xl font-bold leading-tight sm:text-4xl">
                      Hello, {user?.name?.split(" ")[0] || "Customer"}!
                    </h1>

                    <p className="mt-4 max-w-lg text-sm leading-7 text-blue-100 sm:text-base">
                      Welcome to your support workspace. Track your requests,
                      communicate with our team, and get the help you need.
                    </p>

                    <button
                      onClick={() => {
                        setCreateError("");
                        setShowCreateModal(true);
                      }}
                      className="mt-7 inline-flex items-center gap-3 rounded-xl bg-[#F5B82E] px-6 py-3.5 text-sm font-bold text-[#123B5D] shadow-lg transition hover:-translate-y-0.5 hover:bg-amber-400"
                    >
                      <Plus size={19} />
                      Create New Ticket
                      <ChevronRight size={17} />
                    </button>
                  </div>

                  <div className="relative hidden h-44 w-44 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 lg:flex">
                    <div className="flex h-28 w-28 items-center justify-center rounded-full bg-[#087A45] shadow-2xl">
                      <Headset size={55} />
                    </div>

                    <div className="absolute -right-2 top-5 rounded-xl bg-[#F5B82E] p-3 text-[#123B5D] shadow-lg">
                      <MessageSquare size={22} />
                    </div>

                    <div className="absolute -bottom-2 left-0 rounded-xl bg-white p-3 text-[#087A45] shadow-lg">
                      <CheckCircle2 size={22} />
                    </div>
                  </div>
                </div>
              </section>

              {/* Stats */}
              <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      key={stat.title}
                      className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                    >
                      <div className="flex items-center justify-between">
                        <div className={`rounded-xl p-3 ${stat.bg}`}>
                          <Icon size={22} className={stat.color} />
                        </div>

                        <ArrowUpRight size={18} className="text-slate-300" />
                      </div>

                      <p className="mt-5 text-sm font-medium text-slate-500">
                        {stat.title}
                      </p>

                      <h3 className="mt-1 text-3xl font-bold text-[#123B5D]">
                        {stat.value}
                      </h3>

                      <p className="mt-2 text-xs text-slate-400">
                        {stat.note}
                      </p>
                    </div>
                  );
                })}
              </section>

              {/* Tickets */}
              <section
                id="my-tickets"
                className="scroll-mt-24 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm"
              >
                <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-6 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="text-xl font-bold text-[#123B5D]">
                      My Support Tickets
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      View and track all your support requests.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      onClick={fetchTickets}
                      disabled={loading}
                      className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                      <RefreshCw
                        size={16}
                        className={loading ? "animate-spin" : ""}
                      />
                      Refresh
                    </button>

                    <button
                      onClick={() => {
                        setCreateError("");
                        setShowCreateModal(true);
                      }}
                      className="flex items-center gap-2 rounded-xl bg-[#087A45] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#06683B]"
                    >
                      <Plus size={17} />
                      New Ticket
                    </button>
                  </div>
                </div>

                <div className="border-b border-slate-100 p-5">
                  <div className="relative max-w-sm">
                    <Search
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search ticket number or subject..."
                      className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#087A45] focus:ring-2 focus:ring-green-100"
                    />
                  </div>
                </div>

                {loading ? (
                  <div className="py-16 text-center text-sm text-slate-500">
                    <RefreshCw
                      size={25}
                      className="mx-auto mb-3 animate-spin text-[#087A45]"
                    />
                    Loading your tickets...
                  </div>
                ) : error ? (
                  <div className="py-14 text-center">
                    <AlertCircle
                      size={30}
                      className="mx-auto text-red-400"
                    />
                    <p className="mt-3 text-sm text-red-500">{error}</p>

                    <button
                      onClick={fetchTickets}
                      className="mt-4 text-sm font-semibold text-[#087A45]"
                    >
                      Try Again
                    </button>
                  </div>
                ) : filteredTickets.length === 0 ? (
                  <div className="px-5 py-16 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 text-[#087A45]">
                      <Ticket size={30} />
                    </div>

                    <h3 className="mt-4 font-bold text-[#123B5D]">
                      {tickets.length === 0
                        ? "No tickets yet"
                        : "No matching tickets"}
                    </h3>

                    <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
                      {tickets.length === 0
                        ? "Create your first support ticket and our team will get back to you."
                        : "Try searching with another ticket number or subject."}
                    </p>

                    {tickets.length === 0 && (
                      <button
                        onClick={() => setShowCreateModal(true)}
                        className="mt-5 rounded-xl bg-[#087A45] px-5 py-3 text-sm font-bold text-white hover:bg-[#06683B]"
                      >
                        Create Your First Ticket
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[780px] text-left">
                      <thead>
                        <tr className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          <th className="px-6 py-4">Ticket Details</th>
                          <th className="px-5 py-4">Category</th>
                          <th className="px-5 py-4">Priority</th>
                          <th className="px-5 py-4">Status</th>
                          <th className="px-5 py-4">Created</th>
                          <th className="px-5 py-4">Action</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {filteredTickets.map((ticket) => (
                          <tr
                            key={ticket._id}
                            onClick={() => setSelectedTicket(ticket)}
                            className="cursor-pointer transition hover:bg-[#F7FBF8]"
                          >
                            <td className="px-6 py-5">
                              <p className="text-xs font-bold text-[#087A45]">
                                {ticket.ticketNumber}
                              </p>

                              <p className="mt-1 max-w-[250px] truncate text-sm font-semibold text-[#123B5D]">
                                {ticket.subject}
                              </p>
                            </td>

                            <td className="px-5 py-5 text-sm capitalize text-slate-600">
                              {ticket.category}
                            </td>

                            <td className="px-5 py-5">
                              <span
                                className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${priorityStyles[ticket.priority] || ""
                                  }`}
                              >
                                {ticket.priority}
                              </span>
                            </td>

                            <td className="px-5 py-5">
                              <span
                                className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${statusStyles[ticket.status] || ""
                                  }`}
                              >
                                {ticket.status}
                              </span>
                            </td>

                            <td className="px-5 py-5 text-sm text-slate-500">
                              {new Date(ticket.createdAt).toLocaleDateString("en-IN")}
                            </td>

                            <td className="px-5 py-5">
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#087A45]">
                                View <ChevronRight size={15} />
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {!loading && !error && filteredTickets.length > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-6 py-4 text-xs text-slate-500">
                    <span>
                      Showing {filteredTickets.length} of {tickets.length} tickets
                    </span>
                    <span>Click any ticket to view conversation</span>
                  </div>
                )}
              </section>

              {/* Footer */}
              <footer className="flex flex-wrap items-center justify-between gap-3 pb-3 text-xs text-slate-400">
                <p>© 2026 SupportDesk. All rights reserved.</p>
                <p>Customer Support Portal</p>
              </footer>

            </>
          )}
        </main>
      </div>

      {/* Create Ticket Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#087A45]">
                  Customer Support
                </p>

                <h2 className="mt-1 text-xl font-bold text-[#123B5D]">
                  Create Support Ticket
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Tell us about the issue you're facing.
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
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#087A45] focus:ring-2 focus:ring-green-100"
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
                  className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#087A45] focus:ring-2 focus:ring-green-100"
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

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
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
                  className="flex items-center gap-2 rounded-xl bg-[#087A45] px-5 py-3 text-sm font-bold text-white hover:bg-[#06683B] disabled:opacity-50"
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
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-[#087A45]">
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

                <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">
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
                      className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyles[selectedTicket.status] || ""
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
