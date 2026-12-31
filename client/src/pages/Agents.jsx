
import { useEffect, useMemo, useState } from "react";
import {
  Users,
  UserPlus,
  Search,
  RefreshCw,
  Mail,
  CalendarDays,
  X,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  Headset,
} from "lucide-react";
import api from "../services/api";

const getInitials = (name = "Agent") =>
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

function Agents() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");
  const [formError, setFormError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const fetchAgents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/agents");
      setAgents(response.data.agents || []);
    } catch (err) {
      console.error("Fetch Agents Error:", err);
      setError(
        err.response?.data?.message || "Unable to load agents."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgents();
  }, []);

  const filteredAgents = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return agents;

    return agents.filter(
      (agent) =>
        agent.name?.toLowerCase().includes(query) ||
        agent.email?.toLowerCase().includes(query)
    );
  }, [agents, search]);

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const closeModal = () => {
    if (submitting) return;

    setShowModal(false);
    setFormError("");
    setFormData({
      name: "",
      email: "",
      password: "",
    });
  };

  const handleCreateAgent = async (event) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      setFormError("");
      setSuccess("");

      const response = await api.post("/admin/agents", {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });

      setSuccess(response.data.message || "Agent created successfully.");

      setFormData({
        name: "",
        email: "",
        password: "",
      });

      setShowModal(false);
      await fetchAgents();
    } catch (err) {
      console.error("Create Agent Error:", err);
      setFormError(
        err.response?.data?.message || "Unable to create agent."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-7 p-5 sm:p-7 lg:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-[#087A45]">
            Admin Workspace
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#123B5D]">
            Agents Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your support team and create new agents.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormError("");
            setSuccess("");
            setShowModal(true);
          }}
          className="flex items-center gap-2 rounded-xl bg-[#087A45] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#066238]"
        >
          <UserPlus size={18} />
          Add New Agent
        </button>
      </div>

      {/* Stats */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Active Agents
              </p>
              <h2 className="mt-2 text-3xl font-bold text-[#123B5D]">
                {loading ? "—" : agents.length}
              </h2>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-[#087A45]">
              <Users size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Team Status
              </p>
              <h2 className="mt-2 text-xl font-bold text-[#087A45]">
                Active
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Active agents from the database
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Headset size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* Agents Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="text-lg font-bold text-[#123B5D]">
              All Agents
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Support team members registered in SupportDesk
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search agents..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#087A45] sm:w-56"
              />
            </div>

            <button
              type="button"
              onClick={fetchAgents}
              disabled={loading}
              aria-label="Refresh agents"
              className="rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:bg-slate-50 hover:text-[#087A45] disabled:opacity-50"
            >
              <RefreshCw
                size={18}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>
        </div>

        {success && (
          <div className="mx-6 mt-5 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            <CheckCircle2 size={18} />
            {success}
          </div>
        )}

        {error ? (
          <div className="m-6 flex items-center gap-3 rounded-xl bg-red-50 p-5 text-sm text-red-600">
            <AlertCircle size={20} />
            {error}
          </div>
        ) : loading ? (
          <div className="flex items-center justify-center gap-3 py-16 text-sm text-slate-400">
            <LoaderCircle size={20} className="animate-spin" />
            Loading agents...
          </div>
        ) : filteredAgents.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <Users size={35} className="mx-auto text-slate-300" />
            <h3 className="mt-3 font-semibold text-[#123B5D]">
              No agents found
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              {search
                ? "Try another search term."
                : "Create your first support agent to get started."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-4">Agent</th>
                  <th className="px-6 py-4">Email Address</th>
                  <th className="px-6 py-4">Joined Date</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredAgents.map((agent) => (
                  <tr
                    key={agent._id}
                    className="transition hover:bg-slate-50/70"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-50 text-sm font-bold text-[#087A45]">
                          {getInitials(agent.name)}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#123B5D]">
                            {agent.name}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-400">
                            Support Agent
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Mail size={15} />
                        {agent.email}
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-slate-500">
                        <CalendarDays size={15} />
                        {formatDate(agent.createdAt)}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                        Active
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-slate-100 px-6 py-4">
          <p className="text-xs text-slate-400">
            Showing {filteredAgents.length} of {agents.length} agents
          </p>
        </div>
      </section>

      {/* Add Agent Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-[#123B5D]">
                  Add New Agent
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Create a support team account
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={submitting}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateAgent} className="space-y-5 p-6">
              {formError && (
                <div className="flex items-center gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-600">
                  <AlertCircle size={17} />
                  {formError}
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter agent name"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#087A45] focus:ring-2 focus:ring-green-50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="agent@example.com"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#087A45] focus:ring-2 focus:ring-green-50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Temporary Password
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Minimum 8 characters"
                  minLength={8}
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#087A45] focus:ring-2 focus:ring-green-50"
                />
                <p className="mt-2 text-xs text-slate-400">
                  Agent can use this password to log in.
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={submitting}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#087A45] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#066238] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <UserPlus size={17} />
                      Create Agent
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Agents;
