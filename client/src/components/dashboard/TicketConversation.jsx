
import { useEffect, useState } from "react";
import { Send, MessageCircle, RefreshCw, AlertCircle } from "lucide-react";
import api from "../../services/api";

function TicketConversation({ ticketId }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const currentUser = JSON.parse(
    localStorage.getItem("supportdesk_user") || "{}"
  );

  const fetchMessages = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/tickets/${ticketId}/messages`
      );

      setMessages(response.data.messages || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load messages"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (ticketId) {
      fetchMessages();
    }
  }, [ticketId]);

  const handleSendMessage = async (e) => {
    e.preventDefault();

    const messageText = newMessage.trim();

    if (!messageText || sending) return;

    try {
      setSending(true);
      setError("");

      const response = await api.post(
        `/tickets/${ticketId}/messages`,
        {
          message: messageText,
        }
      );

      setMessages(response.data.messages || []);
      setNewMessage("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to send message"
      );
    } finally {
      setSending(false);
    }
  };

  const formatMessageDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">

      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-green-50 p-2 text-[#087A45]">
            <MessageCircle size={18} />
          </div>

          <div>
            <h3 className="font-bold text-[#123B5D]">
              Ticket Conversation
            </h3>
            <p className="text-xs text-slate-500">
              Messages and replies
            </p>
          </div>
        </div>

        <button
          onClick={fetchMessages}
          disabled={loading}
          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-[#087A45] disabled:opacity-50"
          title="Refresh messages"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
        </button>
      </div>

      {/* Messages */}
      <div className="max-h-80 min-h-40 space-y-4 overflow-y-auto bg-slate-50/70 p-4">

        {loading ? (
          <div className="flex min-h-32 items-center justify-center">
            <RefreshCw
              size={24}
              className="animate-spin text-[#087A45]"
            />
          </div>
        ) : error && messages.length === 0 ? (
          <div className="flex min-h-32 flex-col items-center justify-center gap-2 text-center">
            <AlertCircle size={25} className="text-red-500" />
            <p className="text-sm text-red-600">{error}</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex min-h-32 flex-col items-center justify-center text-center">
            <MessageCircle size={28} className="text-slate-300" />
            <p className="mt-2 text-sm font-semibold text-slate-500">
              No messages yet
            </p>
            <p className="text-xs text-slate-400">
              Start the conversation below.
            </p>
          </div>
        ) : (
          messages.map((item) => {
            const senderId =
              item.sender?._id || item.sender;

            const isOwnMessage =
              String(senderId) === String(currentUser._id);

            return (
              <div
                key={item._id}
                className={`flex ${
                  isOwnMessage ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm ${
                    isOwnMessage
                      ? "rounded-br-sm bg-[#087A45] text-white"
                      : "rounded-bl-sm border border-slate-100 bg-white text-[#123B5D]"
                  }`}
                >
                  <div className="mb-1 flex items-center gap-2">
                    <span className="text-xs font-bold">
                      {isOwnMessage
                        ? "You"
                        : item.sender?.name || "User"}
                    </span>

                    {!isOwnMessage && item.sender?.role && (
                      <span className="text-[10px] capitalize opacity-60">
                        {item.sender.role}
                      </span>
                    )}
                  </div>

                  <p className="whitespace-pre-wrap break-words text-sm leading-6">
                    {item.message}
                  </p>

                  <p
                    className={`mt-2 text-right text-[10px] ${
                      isOwnMessage
                        ? "text-green-100"
                        : "text-slate-400"
                    }`}
                  >
                    {formatMessageDate(item.createdAt)}
                  </p>
                </div>
              </div>
            );
          })
        )}

      </div>

      {/* Error */}
      {error && messages.length > 0 && (
        <p className="border-t border-red-100 bg-red-50 px-4 py-2 text-xs text-red-600">
          {error}
        </p>
      )}

      {/* Send Message */}
      <form
        onSubmit={handleSendMessage}
        className="flex items-center gap-2 border-t border-slate-100 bg-white p-3"
      >
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type your message..."
          disabled={sending}
          className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#087A45] focus:ring-2 focus:ring-green-100 disabled:bg-slate-50"
        />

        <button
          type="submit"
          disabled={sending || !newMessage.trim()}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#087A45] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#065f37] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send size={16} />
          <span className="hidden sm:inline">
            {sending ? "Sending..." : "Send"}
          </span>
        </button>
      </form>

    </div>
  );
}

export default TicketConversation;
