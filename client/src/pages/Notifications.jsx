
import { useEffect, useState } from "react";
import {
    Bell,
    BellRing,
    CheckCheck,
    Check,
    RefreshCw,
    AlertCircle,
    MessageSquare,
    Ticket,
    UserCheck,
    Clock,
    ChevronLeft,
    ChevronRight,
    Inbox,
} from "lucide-react";
import api from "../services/api";

const notificationConfig = {
    "new-ticket": {
        icon: Ticket,
        color: "bg-blue-50 text-blue-600",
        label: "New Ticket",
    },
    "ticket-assigned": {
        icon: UserCheck,
        color: "bg-green-50 text-green-600",
        label: "Ticket Assigned",
    },
    "status-updated": {
        icon: Check,
        color: "bg-amber-50 text-amber-600",
        label: "Status Updated",
    },
    "new-message": {
        icon: MessageSquare,
        color: "bg-purple-50 text-purple-600",
        label: "New Message",
    },
    general: {
        icon: Bell,
        color: "bg-slate-100 text-slate-600",
        label: "General",
    },
};

function Notifications({ onUnreadCountChange }) {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [unreadCount, setUnreadCount] = useState(0);
    const [markingId, setMarkingId] = useState("");
    const [markingAll, setMarkingAll] = useState(false);

    // Fetch Notifications
    const fetchNotifications = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/notifications", {
                params: {
                    page,
                    limit: 10,
                },
            });

            const count = response.data.unreadCount || 0;

            setNotifications(response.data.notifications || []);
            setTotal(response.data.total || 0);
            setUnreadCount(count);
            setTotalPages(response.data.totalPages || 1);

            // Update Sidebar unread badge
            onUnreadCountChange?.(count);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load notifications."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, [page]);

    // Mark Single Notification as Read
    const handleMarkAsRead = async (notificationId) => {
        try {
            setMarkingId(notificationId);

            await api.patch(`/notifications/${notificationId}/read`);

            setNotifications((prev) =>
                prev.map((notification) =>
                    notification._id === notificationId
                        ? { ...notification, isRead: true }
                        : notification
                )
            );

            setUnreadCount((prev) => {
                const nextCount = Math.max(0, prev - 1);

                // Update Sidebar immediately
                onUnreadCountChange?.(nextCount);

                return nextCount;
            });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to mark notification as read."
            );
        } finally {
            setMarkingId("");
        }
    };

    // Mark All Notifications as Read
    const handleMarkAllAsRead = async () => {
        if (unreadCount === 0) return;

        try {
            setMarkingAll(true);
            setError("");

            await api.patch("/notifications/read-all");

            setNotifications((prev) =>
                prev.map((notification) => ({
                    ...notification,
                    isRead: true,
                }))
            );

            setUnreadCount(0);

            // Remove Sidebar badge immediately
            onUnreadCountChange?.(0);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to mark all notifications as read."
            );
        } finally {
            setMarkingAll(false);
        }
    };

    // Format Date
    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    return (
        <div className="space-y-6 p-5 sm:p-7 lg:p-8">

            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-sm font-semibold text-[#087A45]">
                        ADMIN WORKSPACE
                    </p>

                    <h1 className="mt-1 text-2xl font-bold text-[#123B5D] sm:text-3xl">
                        Notifications
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        Stay updated with your support activities and ticket events.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={fetchNotifications}
                        disabled={loading}
                        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
                    >
                        <RefreshCw
                            size={16}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>

                    <button
                        type="button"
                        onClick={handleMarkAllAsRead}
                        disabled={unreadCount === 0 || markingAll}
                        className="flex items-center gap-2 rounded-xl bg-[#087A45] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#066238] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {markingAll ? (
                            <RefreshCw size={16} className="animate-spin" />
                        ) : (
                            <CheckCheck size={17} />
                        )}
                        Mark All as Read
                    </button>
                </div>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-slate-500">
                                Total Notifications
                            </p>
                            <h2 className="mt-2 text-3xl font-bold text-[#123B5D]">
                                {total}
                            </h2>
                        </div>
                        <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                            <Bell size={23} />
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-slate-500">
                                Unread Notifications
                            </p>
                            <h2 className="mt-2 text-3xl font-bold text-[#087A45]">
                                {unreadCount}
                            </h2>
                        </div>
                        <div className="rounded-xl bg-green-50 p-3 text-[#087A45]">
                            <BellRing size={23} />
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-slate-500">
                                Read Notifications
                            </p>
                            <h2 className="mt-2 text-3xl font-bold text-[#123B5D]">
                                {Math.max(0, total - unreadCount)}
                            </h2>
                        </div>
                        <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                            <CheckCheck size={23} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Notification List */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                    <div>
                        <h2 className="font-bold text-[#123B5D]">
                            All Notifications
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                            Your latest updates and activities
                        </p>
                    </div>

                    <span className="rounded-lg bg-green-50 px-3 py-1.5 text-xs font-semibold text-[#087A45]">
                        {unreadCount} Unread
                    </span>
                </div>

                {error && (
                    <div className="m-5 flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">
                        <AlertCircle size={18} />
                        {error}
                    </div>
                )}

                {loading ? (
                    <div className="flex min-h-64 items-center justify-center">
                        <RefreshCw
                            size={27}
                            className="animate-spin text-[#087A45]"
                        />
                    </div>
                ) : notifications.length === 0 ? (
                    <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
                        <div className="rounded-2xl bg-slate-50 p-5 text-slate-400">
                            <Inbox size={38} />
                        </div>
                        <h3 className="mt-4 font-bold text-[#123B5D]">
                            No notifications yet
                        </h3>
                        <p className="mt-2 text-sm text-slate-500">
                            Your notifications will appear here when there are new activities.
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100">
                        {notifications.map((notification) => {
                            const config =
                                notificationConfig[notification.type] ||
                                notificationConfig.general;

                            const Icon = config.icon;

                            return (
                                <div
                                    key={notification._id}
                                    className={`flex gap-4 p-5 transition hover:bg-slate-50 ${
                                        !notification.isRead
                                            ? "bg-green-50/40"
                                            : "bg-white"
                                    }`}
                                >
                                    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${config.color}`}>
                                        <Icon size={20} />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="font-bold text-[#123B5D]">
                                                {notification.title}
                                            </h3>

                                            {!notification.isRead && (
                                                <span className="rounded-full bg-green-100 px-2.5 py-1 text-[10px] font-bold uppercase text-[#087A45]">
                                                    Unread
                                                </span>
                                            )}
                                        </div>

                                        <p className="mt-1 text-sm leading-6 text-slate-600">
                                            {notification.message}
                                        </p>

                                        {notification.ticket && (
                                            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                                <Ticket size={14} />
                                                <span className="font-semibold text-[#123B5D]">
                                                    {notification.ticket.ticketNumber}
                                                </span>
                                                {notification.ticket.subject && (
                                                    <span>
                                                        — {notification.ticket.subject}
                                                    </span>
                                                )}
                                            </div>
                                        )}

                                        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                                            <span className="flex items-center gap-1">
                                                <Clock size={13} />
                                                {formatDate(notification.createdAt)}
                                            </span>

                                            {notification.sender?.name && (
                                                <span>
                                                    From: {notification.sender.name}
                                                </span>
                                            )}

                                            <span className="font-semibold">
                                                {config.label}
                                            </span>
                                        </div>
                                    </div>

                                    {!notification.isRead && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleMarkAsRead(notification._id)
                                            }
                                            disabled={markingId === notification._id}
                                            title="Mark as read"
                                            className="flex h-9 shrink-0 items-center gap-1 self-start rounded-lg border border-green-200 bg-white px-3 text-xs font-semibold text-[#087A45] transition hover:bg-green-50 disabled:opacity-50"
                                        >
                                            {markingId === notification._id ? (
                                                <RefreshCw
                                                    size={14}
                                                    className="animate-spin"
                                                />
                                            ) : (
                                                <>
                                                    <Check size={14} />
                                                    <span className="hidden sm:inline">
                                                        Mark Read
                                                    </span>
                                                </>
                                            )}
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Pagination */}
                {!loading && notifications.length > 0 && (
                    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row">
                        <p className="text-sm text-slate-500">
                            Page{" "}
                            <span className="font-semibold text-[#123B5D]">
                                {page}
                            </span>{" "}
                            of{" "}
                            <span className="font-semibold text-[#123B5D]">
                                {totalPages}
                            </span>
                        </p>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                disabled={page <= 1}
                                onClick={() => setPage((prev) => prev - 1)}
                                className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronLeft size={16} />
                                Previous
                            </button>

                            <button
                                type="button"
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
        </div>
    );
}

export default Notifications;
