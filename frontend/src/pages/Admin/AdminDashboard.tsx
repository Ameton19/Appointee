
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Users,
  Building2,
  CalendarCheck,
  CalendarDays,
  ChartNoAxesCombined,
  Settings,
  LogOut,
  ShieldCheck,
  Clock,
  Bell,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

interface AdminStats {
  totalUsers: number;
  totalBusinesses: number;
  totalAppointments: number;
  pendingApprovals: number;
}

function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalBusinesses: 0,
    totalAppointments: 0,
    pendingApprovals: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [unreadCount, setUnreadCount] = useState(0);

  // Fetch real admin statistics
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get("/admin/stats");

        setStats(response.data.stats);
      } catch (error: any) {
        console.error("Failed to fetch admin statistics:", error);

        setError(
          error.response?.data?.message ||
            "Unable to load dashboard statistics."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  // Fetch unread admin notifications
useEffect(() => {
  const fetchUnreadCount = async () => {
    try {
      const response = await api.get("/admin/notifications");
      setUnreadCount(response.data.unreadCount);
    } catch (error) {
      console.error("Failed to fetch notification count:", error);
    }
  };

  fetchUnreadCount();

  const interval = setInterval(fetchUnreadCount, 30000);

  return () => clearInterval(interval);
}, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/appointee-logo.jpg"
              alt="Appointee"
              className="h-14 w-auto object-contain"
            />

            <span className="text-sm font-semibold text-purple-600">
              ADMIN PANEL
            </span>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-gray-600 hover:text-red-600"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-10">
        <div className="mb-10">
          <p className="text-purple-600 font-medium mb-2">
            Administration
          </p>

          <h1 className="text-3xl font-bold text-gray-900">
            Welcome, {user?.firstName || "Admin"}!
          </h1>

          <p className="text-gray-500 mt-2">
            Manage Appointee and monitor platform activities.
          </p>
        </div>

        {/* Statistics Error */}
        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <StatCard
            title="Total Users"
            value={loading ? "..." : String(stats.totalUsers)}
            icon={<Users size={24} />}
            color="purple"
          />

          <StatCard
            title="Businesses"
            value={loading ? "..." : String(stats.totalBusinesses)}
            icon={<Building2 size={24} />}
            color="blue"
          />

          <StatCard
            title="Appointments"
            value={loading ? "..." : String(stats.totalAppointments)}
            icon={<CalendarCheck size={24} />}
            color="green"
          />

          <StatCard
            title="Pending Approvals"
            value={loading ? "..." : String(stats.pendingApprovals)}
            icon={<Clock size={24} />}
            color="orange"
          />
        </div>

        {/* Management Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link to="/admin/users" className="block">
          <ManagementCard
          title="Manage Users"
          description="View and manage registered customers and business owners."
          icon={<Users size={25} />}
          />
          </Link>

          <Link to="/admin/businesses" className="block">
          <ManagementCard
          title="Manage Businesses"
          description="Review business registrations and manage approvals."
          icon={<Building2 size={25} />}
          />
          </Link>

          <Link to="/admin/appointments" className="block">
        <ManagementCard
        title="Manage Appointments"
        description="View and monitor platform appointments."
        icon={<CalendarDays size={25} />}
        />
        </Link>

          <Link to="/admin/analytics" className="block">
          <ManagementCard
          title="Platform Analytics"
          description="Monitor platform performance and growth."
          icon={<ChartNoAxesCombined size={25} />}
          />
          </Link>

          <Link to="/admin/settings" className="block">
          <ManagementCard
          title="Admin Settings"
          description="Manage your administrator account and preferences."
          icon={<Settings size={25} />}
          />
          </Link>

          <Link to="/admin/security" className="block">
      <ManagementCard
      title="Security"
      description="Maintain platform security and administrator access."
      icon={<ShieldCheck size={25} />}
      />
      </Link>

      <Link to="/admin/notifications" className="block">
    <ManagementCard
    title="Notifications"
    description="View important platform activities and updates."
    icon={
  <div className="relative">
    <Bell size={25} />

    {unreadCount > 0 && (
      <span className="absolute -top-3 -right-3 bg-red-600 text-white text-xs font-bold rounded-full min-w-5 h-5 px-1 flex items-center justify-center">
        {unreadCount > 99 ? "99+" : unreadCount}
      </span>
    )}
  </div>
}
    />
  </Link>
        </div>
      </main>
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: string;
}

function StatCard({ title, value, icon, color }: StatCardProps) {
  const colors: Record<string, string> = {
    purple: "bg-purple-100 text-purple-600",
    blue: "bg-blue-100 text-blue-600",
    green: "bg-green-100 text-green-600",
    orange: "bg-orange-100 text-orange-600",
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200">
      <div
        className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 ${colors[color]}`}
      >
        {icon}
      </div>

      <p className="text-gray-500 text-sm">{title}</p>
      <h2 className="text-3xl font-bold text-gray-900 mt-2">{value}</h2>
    </div>
  );
}

interface ManagementCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
}

function ManagementCard({
  title,
  description,
  icon,
}: ManagementCardProps) {
  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 hover:shadow-md transition">
      <div className="bg-purple-100 text-purple-600 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
        {icon}
      </div>

      <h3 className="font-semibold text-gray-900">{title}</h3>

      <p className="text-gray-500 text-sm mt-2">{description}</p>
    </div>
  );
}

export default AdminDashboard;
