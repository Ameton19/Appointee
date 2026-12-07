
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CalendarDays,
  Clock,
  User,
  Search,
  LogOut,
  Settings,
  Loader2,
  MapPin,
  XCircle,
  CheckCircle,
  RefreshCw,
  UserRound,
  Save,
  X,
  CalendarCheck,
  History,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

interface Appointment {
  _id: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  price: number;
  status: "pending" | "confirmed" | "rejected" | "cancelled" | "completed";
  notes?: string;
  business: {
    _id: string;
    name: string;
    logo?: string;
    address?: {
      city?: string;
      state?: string;
    };
  };
  service: {
    _id: string;
    name: string;
    price: number;
    duration: number;
  };
}

interface CustomerProfile {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

type AppointmentFilter =
  | "all"
  | "upcoming"
  | "completed"
  | "cancelled"
  | "pending";

function CustomerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const [activeFilter, setActiveFilter] =
    useState<AppointmentFilter>("all");

  const [showProfile, setShowProfile] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");

  const [profile, setProfile] = useState<CustomerProfile>({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    email: user?.email || "",
    phone: user?.phone || "",
  });

  // Fetch customer appointments
  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/appointments/my-appointments");

      setAppointments(response.data.appointments || []);
    } catch (error: any) {
      console.error("Appointments loading error:", error);

      setError(
        error.response?.data?.message ||
          "Unable to load your appointments. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  // Appointment statistics
  const upcomingAppointments = useMemo(() => {
    return appointments.filter(
      (appointment) =>
        new Date(appointment.startTime) > new Date() &&
        ["pending", "confirmed"].includes(appointment.status)
    );
  }, [appointments]);

  const completedAppointments = appointments.filter(
    (appointment) => appointment.status === "completed"
  );

  const cancelledAppointments = appointments.filter(
    (appointment) => appointment.status === "cancelled"
  );

  // Filter appointments
  const filteredAppointments = useMemo(() => {
    const now = new Date();

    switch (activeFilter) {
      case "upcoming":
        return appointments.filter(
          (appointment) =>
            new Date(appointment.startTime) > now &&
            ["pending", "confirmed"].includes(appointment.status)
        );

      case "completed":
        return appointments.filter(
          (appointment) => appointment.status === "completed"
        );

      case "cancelled":
        return appointments.filter(
          (appointment) => appointment.status === "cancelled"
        );

      case "pending":
        return appointments.filter(
          (appointment) => appointment.status === "pending"
        );

      default:
        return appointments;
    }
  }, [appointments, activeFilter]);

  // Cancel an appointment
  const handleCancelAppointment = async (appointmentId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(appointmentId);

      await api.patch(`/appointments/${appointmentId}/cancel`);

      await fetchAppointments();
    } catch (error: any) {
      console.error("Appointment cancellation error:", error);

      alert(
        error.response?.data?.message ||
          "Unable to cancel this appointment."
      );
    } finally {
      setCancellingId(null);
    }
  };

  // Load customer profile
  const openProfile = async () => {
    setShowProfile(true);
    setProfileError("");
    setProfileSuccess("");
    setProfileLoading(true);

    try {
      const response = await api.get("/auth/profile");

      const customer = response.data.user || response.data.profile || response.data;

      setProfile({
        firstName: customer.firstName || "",
        lastName: customer.lastName || "",
        email: customer.email || "",
        phone: customer.phone || "",
      });
    } catch (error: any) {
      console.error("Profile loading error:", error);

      setProfileError(
        error.response?.data?.message ||
          "Unable to load your profile."
      );
    } finally {
      setProfileLoading(false);
    }
  };

  // Update customer profile
  const handleProfileUpdate = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setSavingProfile(true);
    setProfileError("");
    setProfileSuccess("");

    try {
      const response = await api.patch("/auth/profile", profile);

      const updatedUser =
        response.data.user || response.data.profile || response.data;

      setProfile({
        firstName: updatedUser.firstName || profile.firstName,
        lastName: updatedUser.lastName || profile.lastName,
        email: updatedUser.email || profile.email,
        phone: updatedUser.phone || profile.phone,
      });

      setProfileSuccess("Your profile has been updated successfully.");
    } catch (error: any) {
      console.error("Profile update error:", error);

      setProfileError(
        error.response?.data?.message ||
          "Unable to update your profile."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  // Date formatting
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-NG", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Africa/Lagos",
    });
  };

  // Time formatting
  const formatTime = (date: string) => {
    return new Date(date).toLocaleTimeString("en-NG", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: "Africa/Lagos",
    });
  };

  // Status styling
  const getStatusStyle = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-700";

      case "pending":
        return "bg-yellow-100 text-yellow-700";

      case "rejected":
        return "bg-red-100 text-red-700";

      case "cancelled":
        return "bg-gray-100 text-gray-600";

      case "completed":
        return "bg-blue-100 text-blue-700";

      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center">
            <img
              src="/appointee-logo.jpg"
              alt="Appointee"
              className="h-14 w-auto object-contain"
            />
          </Link>

          <div className="flex items-center gap-5">
            <button
              onClick={openProfile}
              className="hidden sm:flex items-center gap-2 text-gray-600 hover:text-purple-600"
            >
              <User size={18} />
              My Profile
            </button>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-gray-600 hover:text-red-600"
            >
              <LogOut size={18} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">

        {/* Welcome Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 mb-10">
          <div>
            <p className="text-purple-600 font-medium mb-2">
              Customer Dashboard
            </p>

            <h1 className="text-3xl font-bold text-gray-900">
              Welcome back, {user?.firstName || "Customer"}!
            </h1>

            <p className="text-gray-500 mt-2">
              Manage your appointments and discover services.
            </p>
          </div>

          <Link
            to="/explore"
            className="inline-flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-5 py-3 rounded-lg font-medium transition"
          >
            <Search size={18} />
            Book an Appointment
          </Link>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">

          <StatCard
            title="Total Appointments"
            value={loading ? "..." : String(appointments.length)}
            icon={<CalendarDays size={24} />}
            color="purple"
          />

          <StatCard
            title="Upcoming Bookings"
            value={loading ? "..." : String(upcomingAppointments.length)}
            icon={<Clock size={24} />}
            color="blue"
          />

          <StatCard
            title="Completed"
            value={loading ? "..." : String(completedAppointments.length)}
            icon={<CheckCircle size={24} />}
            color="green"
          />

          <StatCard
            title="Cancelled"
            value={loading ? "..." : String(cancelledAppointments.length)}
            icon={<History size={24} />}
            color="orange"
          />

        </div>

        {/* Appointment Management */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-10">

          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                My Appointments
              </h2>

              <p className="text-gray-500 text-sm mt-1">
                View and manage all your bookings.
              </p>
            </div>

            <button
              onClick={fetchAppointments}
              disabled={loading}
              className="flex items-center gap-2 text-purple-600 hover:text-purple-800 font-medium text-sm disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {/* Appointment Filters */}
          <div className="flex flex-wrap gap-2 mb-6">
            {(
              [
                "all",
                "upcoming",
                "pending",
                "completed",
                "cancelled",
              ] as AppointmentFilter[]
            ).map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition ${
                  activeFilter === filter
                    ? "bg-purple-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {filter === "all" ? "All Appointments" : filter}
              </button>
            ))}
          </div>

          {/* Loading */}
          {loading && (
            <div className="flex items-center justify-center py-12 text-purple-600 gap-2">
              <Loader2 className="animate-spin" size={22} />
              Loading your appointments...
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="text-center py-10">
              <p className="text-red-600">{error}</p>

              <button
                onClick={fetchAppointments}
                className="mt-4 text-purple-600 font-semibold"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && filteredAppointments.length === 0 && (
            <div className="text-center py-12">
              <CalendarDays
                size={48}
                className="mx-auto text-gray-300"
              />

              <h3 className="text-lg font-semibold text-gray-800 mt-4">
                No appointments found
              </h3>

              <p className="text-gray-500 mt-2">
                {activeFilter === "all"
                  ? "Your bookings will appear here when you make one."
                  : `You don't have any ${activeFilter} appointments.`}
              </p>

              <Link
                to="/explore"
                className="inline-block mt-5 bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-medium"
              >
                Explore Services
              </Link>
            </div>
          )}

          {/* Appointment List */}
          {!loading && !error && filteredAppointments.length > 0 && (
            <div className="space-y-5">
              {filteredAppointments.map((appointment) => {
                const address = [
                  appointment.business?.address?.city,
                  appointment.business?.address?.state,
                ]
                  .filter(Boolean)
                  .join(", ");

                const appointmentTime = new Date(
                  appointment.startTime
                ).getTime();

                const canCancel =
                  ["pending", "confirmed"].includes(appointment.status) &&
                  appointmentTime > Date.now();

                return (
                  <div
                    key={appointment._id}
                    className="border border-gray-200 rounded-xl p-5 hover:border-purple-200 transition"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">

                      <div>
                        <h3 className="text-lg font-bold text-gray-900">
                          {appointment.service?.name || "Service unavailable"}
                        </h3>

                        <p className="text-purple-600 font-medium mt-1">
                          {appointment.business?.name || "Business unavailable"}
                        </p>

                        {address && (
                          <p className="flex items-center gap-2 text-sm text-gray-500 mt-2">
                            <MapPin size={15} />
                            {address}
                          </p>
                        )}
                      </div>

                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${getStatusStyle(
                          appointment.status
                        )}`}
                      >
                        {appointment.status}
                      </span>

                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-5 border-t border-gray-100">

                      <div>
                        <p className="text-xs text-gray-500 mb-1">
                          Appointment Date
                        </p>

                        <p className="font-medium text-gray-800">
                          {formatDate(appointment.startTime)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500 mb-1">
                          Appointment Time
                        </p>

                        <p className="font-medium text-gray-800">
                          {formatTime(appointment.startTime)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500 mb-1">
                          Price
                        </p>

                        <p className="font-semibold text-gray-900">
                          ₦{appointment.price.toLocaleString("en-NG")}
                        </p>
                      </div>

                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 mt-5">

                      <p className="text-sm text-gray-500">
                        Duration: {appointment.service?.duration ?? "—"} minutes
                      </p>

                      {canCancel && (
                        <button
                          onClick={() =>
                            handleCancelAppointment(appointment._id)
                          }
                          disabled={cancellingId === appointment._id}
                          className="flex items-center gap-2 text-red-600 hover:text-red-800 text-sm font-medium disabled:opacity-50"
                        >
                          {cancellingId === appointment._id ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : (
                            <XCircle size={16} />
                          )}

                          Cancel Appointment
                        </button>
                      )}

                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="bg-purple-100 text-purple-600 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <Search size={24} />
            </div>

            <h3 className="text-lg font-bold text-gray-900">
              Discover Services
            </h3>

            <p className="text-gray-500 text-sm mt-2 mb-5">
              Find businesses and services that match your needs.
            </p>

            <Link
              to="/explore"
              className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-5 py-3 rounded-lg font-medium transition"
            >
              Explore Services
            </Link>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="bg-green-100 text-green-600 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <UserRound size={24} />
            </div>

            <h3 className="text-lg font-bold text-gray-900">
              Manage Your Profile
            </h3>

            <p className="text-gray-500 text-sm mt-2 mb-5">
              Update your name, email address and phone number.
            </p>

            <button
              onClick={openProfile}
              className="inline-flex items-center gap-2 border border-gray-300 hover:bg-gray-50 text-gray-700 px-5 py-3 rounded-lg font-medium transition"
            >
              <Settings size={18} />
              Account Settings
            </button>
          </div>

        </div>
      </main>

      {/* Profile Modal */}
      {showProfile && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">

            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  My Profile
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Manage your personal information.
                </p>
              </div>

              <button
                onClick={() => setShowProfile(false)}
                className="text-gray-500 hover:text-gray-800"
              >
                <X size={22} />
              </button>
            </div>

            <div className="p-6">
              {profileLoading ? (
                <div className="flex items-center justify-center py-10 text-purple-600 gap-2">
                  <Loader2 size={22} className="animate-spin" />
                  Loading profile...
                </div>
              ) : (
                <form onSubmit={handleProfileUpdate} className="space-y-5">

                  {profileError && (
                    <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
                      {profileError}
                    </div>
                  )}

                  {profileSuccess && (
                    <div className="bg-green-50 text-green-700 p-3 rounded-lg text-sm">
                      {profileSuccess}
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      First Name
                    </label>

                    <input
                      type="text"
                      required
                      value={profile.firstName}
                      onChange={(event) =>
                        setProfile({
                          ...profile,
                          firstName: event.target.value,
                        })
                      }
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Last Name
                    </label>

                    <input
                      type="text"
                      required
                      value={profile.lastName}
                      onChange={(event) =>
                        setProfile({
                          ...profile,
                          lastName: event.target.value,
                        })
                      }
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address
                    </label>

                    <input
                      type="email"
                      required
                      value={profile.email}
                      onChange={(event) =>
                        setProfile({
                          ...profile,
                          email: event.target.value,
                        })
                      }
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number
                    </label>

                    <input
                      type="tel"
                      value={profile.phone}
                      onChange={(event) =>
                        setProfile({
                          ...profile,
                          phone: event.target.value,
                        })
                      }
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="flex-1 flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-5 py-3 rounded-lg font-medium disabled:opacity-50"
                    >
                      {savingProfile ? (
                        <Loader2 size={18} className="animate-spin" />
                      ) : (
                        <Save size={18} />
                      )}

                      {savingProfile ? "Saving..." : "Save Changes"}
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowProfile(false)}
                      className="flex-1 border border-gray-300 hover:bg-gray-50 text-gray-700 px-5 py-3 rounded-lg font-medium"
                    >
                      Close
                    </button>
                  </div>

                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Reusable statistics card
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
    <div className="bg-white p-6 rounded-xl border border-gray-200 hover:shadow-sm transition">
      <div
        className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 ${colors[color]}`}
      >
        {icon}
      </div>

      <p className="text-gray-500 text-sm">{title}</p>

      <h2 className="text-3xl font-bold text-gray-900 mt-2">
        {value}
      </h2>
    </div>
  );
}

export default CustomerDashboard;
