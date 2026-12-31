import TicketConversation from "../components/dashboard/TicketConversation";
import { useEffect, useState } from "react";
import {
    Search,
    Filter,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
    Ticket,
    User,
    CalendarDays,
    AlertCircle,
    X,
    Mail,
    UserCheck,
    Save,
} from "lucide-react";
import api from "../services/api";

const statusStyles = {
    open: "bg-blue-50 text-blue-700",
    "in-progress": "bg-purple-50 text-purple-700",
    resolved: "bg-green-50 text-green-700",
    closed: "bg-slate-100 text-slate-600",
};

const priorityStyles = {
    low: "bg-slate-100 text-slate-600",
    medium: "bg-blue-50 text-blue-700",
    high: "bg-orange-50 text-orange-700",
    urgent: "bg-red-50 text-red-700",
};

function AllTickets() {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [priority, setPriority] = useState("");

    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(1);

    const [selectedTicket, setSelectedTicket] = useState(null);
    const [statusDraft, setStatusDraft] = useState("open");
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [statusUpdateError, setStatusUpdateError] = useState("");
    const [statusUpdateSuccess, setStatusUpdateSuccess] = useState("");
    // Agent Assignment
    const [agents, setAgents] = useState([]);
    const [agentDraft, setAgentDraft] = useState("");
    const [loadingAgents, setLoadingAgents] = useState(false);
    const [assigningAgent, setAssigningAgent] = useState(false);
    const [assignError, setAssignError] = useState("");
    const [assignSuccess, setAssignSuccess] = useState("");


    // Fetch Active Agents
    const fetchAgents = async () => {
        try {
            setLoadingAgents(true);

            const response = await api.get("/admin/agents");

            setAgents(response.data.agents || []);
        } catch (err) {
            setAssignError(
                err.response?.data?.message || "Failed to load agents"
            );
        } finally {
            setLoadingAgents(false);
        }
    };
    // Fetch Tickets
    const fetchTickets = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/tickets", {
                params: {
                    page,
                    limit: 10,
                    search: search.trim() || undefined,
                    status: status || undefined,
                    priority: priority || undefined,
                },
            });

            setTickets(response.data.tickets || []);
            setTotal(response.data.total || 0);
            setTotalPages(response.data.totalPages || 1);
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to load tickets"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(fetchTickets, 400);
        return () => clearTimeout(timer);
    }, [page, search, status, priority]);

    // Reset Filters
    const handleReset = () => {
        setSearch("");
        setStatus("");
        setPriority("");
        setPage(1);
    };

    // Format Date
    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    // Open Ticket Details
    const handleOpenTicket = (ticket) => {
        setSelectedTicket(ticket);
        setStatusDraft(ticket.status || "open");
        setStatusUpdateError("");
        setStatusUpdateSuccess("");
        setAgentDraft(ticket.assignedAgent?._id || "");
        setAssignError("");
        setAssignSuccess("");
    };

    // Assign Ticket to Agent
    const handleAssignAgent = async () => {
        if (!selectedTicket || !agentDraft) {
            setAssignError("Please select an agent first.");
            return;
        }

        try {
            setAssigningAgent(true);
            setAssignError("");
            setAssignSuccess("");

            const response = await api.patch(
                `/tickets/${selectedTicket._id}/assign`,
                { agentId: agentDraft }
            );

            const updatedTicket = response.data.ticket;

            setSelectedTicket(updatedTicket);

            setTickets((prevTickets) =>
                prevTickets.map((ticket) =>
                    ticket._id === updatedTicket._id
                        ? updatedTicket
                        : ticket
                )
            );

            setAssignSuccess("Agent assigned successfully!");
        } catch (err) {
            setAssignError(
                err.response?.data?.message || "Failed to assign agent."
            );
        } finally {
            setAssigningAgent(false);
        }
    };
    // Update Ticket Status
    const handleStatusUpdate = async () => {
        if (!selectedTicket) return;

        try {
            setUpdatingStatus(true);
            setStatusUpdateError("");
            setStatusUpdateSuccess("");

            const response = await api.patch(
                `/tickets/${selectedTicket._id}/status`,
                {
                    status: statusDraft,
                }
            );

            const updatedTicket = {
                ...selectedTicket,
                ...(response.data.ticket || {}),
                status: statusDraft,
            };

            setSelectedTicket(updatedTicket);

            setTickets((prevTickets) =>
                prevTickets.map((ticket) =>
                    ticket._id === updatedTicket._id
                        ? updatedTicket
                        : ticket
                )
            );

            setStatusUpdateSuccess(
                "Ticket status updated successfully!"
            );
        } catch (err) {
            setStatusUpdateError(
                err.response?.data?.message ||
                "Failed to update ticket status"
            );
        } finally {
            setUpdatingStatus(false);
        }
    };

    // Close Modal
    const handleCloseModal = () => {
        if (updatingStatus) return;

        setSelectedTicket(null);
        setStatusUpdateError("");
        setStatusUpdateSuccess("");
    };

    return (
        <div className="space-y-6 p-5 sm:p-7 lg:p-8">

            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-sm font-semibold text-[#087A45]">
                        SUPPORT MANAGEMENT
                    </p>

                    <h1 className="mt-1 text-2xl font-bold text-[#123B5D] sm:text-3xl">
                        All Tickets
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        Manage and monitor all customer support requests.
                    </p>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                    <div className="rounded-lg bg-green-50 p-2 text-[#087A45]">
                        <Ticket size={20} />
                    </div>

                    <div>
                        <p className="text-xs text-slate-500">
                            Total Records
                        </p>
                        <p className="text-xl font-bold text-[#123B5D]">
                            {total}
                        </p>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                <div className="mb-4 flex items-center gap-2 font-semibold text-[#123B5D]">
                    <Filter size={18} />
                    Filters & Search
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
                    <div className="relative md:col-span-2">
                        <Search
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                            placeholder="Search ticket number or subject..."
                            className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#087A45] focus:ring-2 focus:ring-green-100"
                        />
                    </div>

                    <select
                        value={status}
                        onChange={(e) => {
                            setStatus(e.target.value);
                            setPage(1);
                        }}
                        className="rounded-xl border border-slate-200 px-3 py-3 text-sm text-slate-700 outline-none focus:border-[#087A45]"
                    >
                        <option value="">All Statuses</option>
                        <option value="open">Open</option>
                        <option value="in-progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                        <option value="closed">Closed</option>
                    </select>

                    <select
                        value={priority}
                        onChange={(e) => {
                            setPriority(e.target.value);
                            setPage(1);
                        }}
                        className="rounded-xl border border-slate-200 px-3 py-3 text-sm text-slate-700 outline-none focus:border-[#087A45]"
                    >
                        <option value="">All Priorities</option>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="urgent">Urgent</option>
                    </select>
                </div>

                <div className="mt-4 flex justify-end">
                    <button
                        onClick={handleReset}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-[#087A45]"
                    >
                        <RefreshCw size={15} />
                        Reset Filters
                    </button>
                </div>
            </div>

            {/* Ticket Table */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                    <div>
                        <h2 className="font-bold text-[#123B5D]">
                            Ticket Records
                        </h2>

                        <p className="mt-1 text-xs text-slate-500">
                            Latest customer support requests
                        </p>
                    </div>

                    <span className="rounded-lg bg-green-50 px-3 py-1.5 text-xs font-semibold text-[#087A45]">
                        {total} Tickets
                    </span>
                </div>

                {loading ? (
                    <div className="flex min-h-64 items-center justify-center">
                        <RefreshCw
                            className="animate-spin text-[#087A45]"
                            size={26}
                        />
                    </div>
                ) : error ? (
                    <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-4 text-center">
                        <AlertCircle className="text-red-500" size={30} />
                        <p className="text-sm text-red-600">{error}</p>

                        <button
                            onClick={fetchTickets}
                            className="rounded-lg bg-[#087A45] px-4 py-2 text-sm font-semibold text-white"
                        >
                            Try Again
                        </button>
                    </div>
                ) : tickets.length === 0 ? (
                    <div className="flex min-h-64 flex-col items-center justify-center gap-2 text-slate-400">
                        <Ticket size={35} />
                        <p className="font-semibold text-slate-600">
                            No tickets found
                        </p>
                        <p className="text-sm">
                            Try changing your search or filters.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[850px] text-left">
                            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                <tr>
                                    <th className="px-5 py-4">Ticket</th>
                                    <th className="px-5 py-4">Customer</th>
                                    <th className="px-5 py-4">Category</th>
                                    <th className="px-5 py-4">Priority</th>
                                    <th className="px-5 py-4">Status</th>
                                    <th className="px-5 py-4">Created</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {tickets.map((ticket) => (
                                    <tr
                                        key={ticket._id}
                                        onClick={() => handleOpenTicket(ticket)}
                                        className="cursor-pointer transition hover:bg-green-50/50"
                                    >
                                        <td className="px-5 py-4">
                                            <p className="font-semibold text-[#123B5D]">
                                                {ticket.ticketNumber}
                                            </p>

                                            <p className="mt-1 max-w-52 truncate text-xs text-slate-500">
                                                {ticket.subject}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2">
                                                <div className="rounded-full bg-slate-100 p-2 text-slate-500">
                                                    <User size={15} />
                                                </div>

                                                <div>
                                                    <p className="text-sm font-semibold text-slate-700">
                                                        {ticket.customer?.name || "Unknown"}
                                                    </p>

                                                    <p className="text-xs text-slate-400">
                                                        {ticket.customer?.email || ""}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4 text-sm capitalize text-slate-600">
                                            {ticket.category || "General"}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${priorityStyles[ticket.priority] ||
                                                    "bg-slate-100 text-slate-600"
                                                    }`}
                                            >
                                                {ticket.priority || "Normal"}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${statusStyles[ticket.status] ||
                                                    "bg-slate-100 text-slate-600"
                                                    }`}
                                            >
                                                {ticket.status?.replace("-", " ") || "Unknown"}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2 text-sm text-slate-500">
                                                <CalendarDays size={15} />
                                                {formatDate(ticket.createdAt)}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                {!loading && !error && tickets.length > 0 && (
                    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row">
                        <p className="text-sm text-slate-500">
                            Page{" "}
                            <span className="font-semibold text-[#123B5D]">
                                {page}
                            </span>
                            {" "}of{" "}
                            <span className="font-semibold text-[#123B5D]">
                                {totalPages}
                            </span>
                            {" "}({total} records)
                        </p>

                        <div className="flex items-center gap-2">
                            <button
                                disabled={page <= 1}
                                onClick={() => setPage((prev) => prev - 1)}
                                className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronLeft size={16} />
                                Previous
                            </button>

                            <button
                                disabled={page >= totalPages}
                                onClick={() => setPage((prev) => prev + 1)}
                                className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Next
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Ticket Details Modal */}
            {selectedTicket && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
                    onClick={handleCloseModal}
                >
                    <div
                        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-5">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-widest text-[#087A45]">
                                    Ticket Information
                                </p>

                                <h2 className="mt-1 text-xl font-bold text-[#123B5D]">
                                    {selectedTicket.ticketNumber}
                                </h2>
                            </div>

                            <button
                                onClick={handleCloseModal}
                                disabled={updatingStatus}
                                className="rounded-xl bg-slate-100 p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                                aria-label="Close modal"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Modal Content */}
                        <div className="space-y-6 p-6">

                            {/* Subject and Description */}
                            <div>
                                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                    Subject
                                </label>

                                <h3 className="mt-2 text-lg font-bold text-[#123B5D]">
                                    {selectedTicket.subject}
                                </h3>

                                <label className="mt-5 block text-xs font-bold uppercase tracking-wider text-slate-400">
                                    Description
                                </label>

                                <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                                    {selectedTicket.description || "No description available"}
                                </p>
                            </div>

                            <div className="border-t border-slate-100" />

                            {/* Customer and Agent */}
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <div className="rounded-xl bg-slate-50 p-4">
                                    <div className="mb-3 flex items-center gap-2 text-[#087A45]">
                                        <User size={18} />
                                        <span className="text-xs font-bold uppercase tracking-wider">
                                            Customer
                                        </span>
                                    </div>

                                    <p className="font-semibold text-[#123B5D]">
                                        {selectedTicket.customer?.name || "Unknown"}
                                    </p>

                                    <p className="mt-1 flex items-center gap-2 break-all text-xs text-slate-500">
                                        <Mail size={13} />
                                        {selectedTicket.customer?.email || "No email"}
                                    </p>
                                </div>

                                <div className="rounded-xl bg-slate-50 p-4">
                                    <div className="mb-3 flex items-center gap-2 text-[#087A45]">
                                        <UserCheck size={18} />
                                        <span className="text-xs font-bold uppercase tracking-wider">
                                            Assigned Agent
                                        </span>
                                    </div>

                                    <p className="font-semibold text-[#123B5D]">
                                        {selectedTicket.assignedAgent?.name || "Not assigned"}
                                    </p>

                                    <p className="mt-1 text-xs text-slate-500">
                                        {selectedTicket.assignedAgent?.email || ""}
                                    </p>
                                </div>
                            </div>

                            {/* Assign Agent Section */}
                            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                                <div className="mb-3 flex items-center gap-2 text-[#087A45]">
                                    <UserCheck size={18} />
                                    <h3 className="text-sm font-bold text-[#123B5D]">
                                        Assign Support Agent
                                    </h3>
                                </div>

                                <div className="flex flex-col gap-3 sm:flex-row">
                                    <select
                                        value={agentDraft}
                                        onFocus={() => {
                                            if (agents.length === 0) fetchAgents();
                                        }}
                                        onChange={(e) => {
                                            setAgentDraft(e.target.value);
                                            setAssignError("");
                                            setAssignSuccess("");
                                        }}
                                        disabled={loadingAgents || assigningAgent}
                                        className="w-full flex-1 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-[#087A45] disabled:opacity-50"
                                    >
                                        <option value="">
                                            {loadingAgents ? "Loading agents..." : "Select an agent"}
                                        </option>

                                        {agents.map((agent) => (
                                            <option key={agent._id} value={agent._id}>
                                                {agent.name} ({agent.email})
                                            </option>
                                        ))}
                                    </select>

                                    <button
                                        type="button"
                                        onClick={handleAssignAgent}
                                        disabled={!agentDraft || assigningAgent || loadingAgents}
                                        className="flex items-center justify-center gap-2 rounded-xl bg-[#087A45] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#065f37] disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {assigningAgent ? (
                                            <>
                                                <RefreshCw size={16} className="animate-spin" />
                                                Assigning...
                                            </>
                                        ) : (
                                            <>
                                                <UserCheck size={16} />
                                                Assign Agent
                                            </>
                                        )}
                                    </button>
                                </div>

                                {assignError && (
                                    <p className="mt-3 text-sm font-medium text-red-600">
                                        {assignError}
                                    </p>
                                )}

                                {assignSuccess && (
                                    <p className="mt-3 text-sm font-medium text-green-700">
                                        {assignSuccess}
                                    </p>
                                )}
                            </div>
                            {/* Ticket Details */}
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                        Category
                                    </label>

                                    <p className="mt-2 font-semibold capitalize text-slate-700">
                                        {selectedTicket.category || "General"}
                                    </p>
                                </div>

                                <div>
                                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                        Created Date
                                    </label>

                                    <p className="mt-2 flex items-center gap-2 text-sm font-medium text-slate-700">
                                        <CalendarDays size={16} />
                                        {formatDate(selectedTicket.createdAt)}
                                    </p>
                                </div>

                                <div>
                                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                        Priority
                                    </label>

                                    <div className="mt-2">
                                        <span
                                            className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${priorityStyles[selectedTicket.priority] ||
                                                "bg-slate-100 text-slate-600"
                                                }`}
                                        >
                                            {selectedTicket.priority || "Normal"}
                                        </span>
                                    </div>
                                </div>

                                {/* Update Ticket Status */}
                                <div>
                                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                        Update Ticket Status
                                    </label>

                                    <select
                                        value={statusDraft}
                                        onChange={(e) => {
                                            setStatusDraft(e.target.value);
                                            setStatusUpdateError("");
                                            setStatusUpdateSuccess("");
                                        }}
                                        disabled={updatingStatus}
                                        className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-[#087A45] focus:ring-2 focus:ring-green-100 disabled:opacity-50"
                                    >
                                        <option value="open">Open</option>
                                        <option value="in-progress">In Progress</option>
                                        <option value="resolved">Resolved</option>
                                        <option value="closed">Closed</option>
                                    </select>
                                </div>
                            </div>
                            {/* Ticket Conversation */}
                            <div className="border-t border-slate-100 pt-5">
                                <TicketConversation ticketId={selectedTicket._id} />
                            </div>
                            {/* Update Messages */}
                            {statusUpdateError && (
                                <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
                                    {statusUpdateError}
                                </div>
                            )}

                            {statusUpdateSuccess && (
                                <div className="rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
                                    {statusUpdateSuccess}
                                </div>
                            )}

                            {/* Modal Footer */}
                            <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
                                <button
                                    onClick={handleCloseModal}
                                    disabled={updatingStatus}
                                    className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Close Details
                                </button>

                                <button
                                    onClick={handleStatusUpdate}
                                    disabled={
                                        updatingStatus ||
                                        statusDraft === selectedTicket.status
                                    }
                                    className="flex items-center justify-center gap-2 rounded-xl bg-[#087A45] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#065f37] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {updatingStatus ? (
                                        <>
                                            <RefreshCw size={16} className="animate-spin" />
                                            Updating...
                                        </>
                                    ) : (
                                        <>
                                            <Save size={16} />
                                            Save Status
                                        </>
                                    )}
                                </button>
                            </div>

                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

export default AllTickets;
