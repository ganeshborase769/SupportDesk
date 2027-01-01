
import { useEffect, useState } from "react";
import {
  UserRound,
  Bell,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import api from "../services/api";

function Settings({ user, onUserUpdate }) {
  const [profile, setProfile] = useState({
    name: user?.name || "",
    email: user?.email || "",
  });

  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    inAppNotifications: true,
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await api.get("/auth/me");
        const currentUser = response.data.user;

        setProfile({
          name: currentUser.name || "",
          email: currentUser.email || "",
        });

        setPreferences({
          emailNotifications:
            currentUser.notificationPreferences?.emailNotifications ?? true,
          inAppNotifications:
            currentUser.notificationPreferences?.inAppNotifications ?? true,
        });
      } catch (err) {
        setError("Unable to load settings.");
      }
    };

    fetchSettings();
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await api.put("/auth/profile", profile);
      const updatedUser = response.data.user;

      setProfile({
        name: updatedUser.name,
        email: updatedUser.email,
      });

      onUserUpdate?.(updatedUser);
      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update profile.");
    } finally {
      setLoading(false);
    }
  };

  const handlePreferencesSave = async () => {
    setLoading(true);
    setMessage("");
    setError("");

    try {
      await api.put("/auth/preferences", preferences);
      setMessage("Notification preferences saved successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save notification preferences."
      );
    } finally {
      setLoading(false);
    }
  };

  const togglePreference = (key) => {
    setPreferences((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
  };

  return (
    <div className="min-h-screen space-y-7 bg-[#F4F8F5] p-5 sm:p-7 lg:p-8">
      <div>
        <p className="text-sm font-semibold text-[#087A45]">
          Admin Workspace
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#123B5D]">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your profile and notification preferences.
        </p>
      </div>

      {(message || error) && (
        <div
          className={`flex items-center gap-2 rounded-xl border p-4 text-sm ${
            error
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-green-200 bg-green-50 text-green-700"
          }`}
        >
          {error ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
          {error || message}
        </div>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-[#E5F3EB] p-3 text-[#087A45]">
            <UserRound size={22} />
          </div>
          <div>
            <h2 className="font-bold text-[#123B5D]">Admin Profile</h2>
            <p className="text-sm text-slate-500">
              Update your account information.
            </p>
          </div>
        </div>

        <form onSubmit={handleProfileSave} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Full Name
            </label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) =>
                setProfile({ ...profile, name: e.target.value })
              }
              required
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#087A45] focus:ring-2 focus:ring-green-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Email Address
            </label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) =>
                setProfile({ ...profile, email: e.target.value })
              }
              required
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#087A45] focus:ring-2 focus:ring-green-100"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-[#087A45] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#066238] disabled:opacity-60"
          >
            <Save size={17} />
            Save Profile
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
            <Bell size={22} />
          </div>
          <div>
            <h2 className="font-bold text-[#123B5D]">
              Notification Preferences
            </h2>
            <p className="text-sm text-slate-500">
              Choose how you want to receive notifications.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          {[
            {
              key: "emailNotifications",
              title: "Email Notifications",
              description: "Receive updates through your email.",
            },
            {
              key: "inAppNotifications",
              title: "In-App Notifications",
              description: "Receive alerts inside SupportDesk.",
            },
          ].map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between gap-4 border-b border-slate-100 pb-5 last:border-0 last:pb-0"
            >
              <div>
                <p className="font-semibold text-slate-800">{item.title}</p>
                <p className="mt-1 text-sm text-slate-500">
                  {item.description}
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={preferences[item.key]}
                onClick={() => togglePreference(item.key)}
                className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                  preferences[item.key] ? "bg-[#087A45]" : "bg-slate-300"
                }`}
              >
                <span
                  className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${
                    preferences[item.key] ? "left-6" : "left-1"
                  }`}
                />
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={handlePreferencesSave}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-[#087A45] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#066238] disabled:opacity-60"
          >
            <Save size={17} />
            Save Preferences
          </button>
        </div>
      </section>
    </div>
  );
}

export default Settings;
