
import { useEffect, useState } from "react";
import Login from "./pages/Login";
import AdminDashboard from "./pages/dashboards/AdminDashboard";
import AgentDashboard from "./pages/dashboards/AgentDashboard";
import CustomerDashboard from "./pages/dashboards/CustomerDashboard";

function App() {
  const [user, setUser] = useState(null);
  const [checkingLogin, setCheckingLogin] = useState(true);

  // Restore login after browser refresh
  useEffect(() => {
    const savedToken = localStorage.getItem("supportdesk_token");
    const savedUser = localStorage.getItem("supportdesk_user");

    if (savedToken && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem("supportdesk_token");
        localStorage.removeItem("supportdesk_user");
      }
    }

    setCheckingLogin(false);
  }, []);

  // Logout function
  const handleLogout = () => {
    localStorage.removeItem("supportdesk_token");
    localStorage.removeItem("supportdesk_user");
    setUser(null);
  };

  // Loading
  if (checkingLogin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F8F5]">
        <p className="font-semibold text-[#123B5D]">
          Loading SupportDesk...
        </p>
      </div>
    );
  }

  // Login
  if (!user) {
    return <Login onLogin={setUser} />;
  }

  // Admin Dashboard
  if (user.role === "admin") {
    return (
      <AdminDashboard
        user={user}
        onLogout={handleLogout}
      />
    );
  }
  // Agent Dashboard
  if (user.role === "agent") {
    return (
      <AgentDashboard
        user={user}
        onLogout={handleLogout}
      />
    );
  }

  // Customer Dashboard
  if (user.role === "customer") {
    return (
      <CustomerDashboard
        user={user}
        onLogout={handleLogout}
      />
    );
  }
  // Other roles
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F8F5] p-5">
      <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-bold text-[#123B5D]">
          Welcome, {user.name}
        </h1>
        <p className="mt-2 text-slate-500">
          Your {user.role} dashboard is coming soon.
        </p>

        <button
          onClick={handleLogout}
          className="mt-5 rounded-xl bg-red-500 px-5 py-3 text-sm font-semibold text-white"
        >
          Logout
        </button>
      </div>
    </div>
  );
}

export default App;
