
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  Clock,
  MapPin,
  XCircle,
  RefreshCw,
  Loader2,
  Search,
  ArrowLeft,
} from "lucide-react";
import api from "../../services/api";

interface Appointment {
  _id: string;
  startTime: string;
  price: number;
  status: "pending" | "confirmed" | "rejected" | "cancelled" | "completed";
  business: {
    _id: string;
    name: string;
    address?: {
      city?: string;
      state?: string;
    };
  };
  service: {
    _id: string;
    name: string;
    duration: number;
  };
}

type Filter =
  | "all"
  | "upcoming"
  | "pending"
  | "completed"
  | "cancelled";

function CustomerAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState<Filter>("all");
  const [cancellingId, setCancellingId] = useState<string | null>(null);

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

  const counts = useMemo(() => {
    const now = Date.now();

    return {
      all: appointments.length,
      upcoming: appointments.filter(
        (a) =>
          new Date(a.startTime).getTime() > now &&
          ["pending", "confirmed"].includes(a.status)
      ).length,
      pending: appointments.filter((a) => a.status === "pending").length,
      completed: appointments.filter((a) => a.status === "completed").length,
      cancelled: appointments.filter(
        (a) => ["cancelled", "rejected"].includes(a.status)
      ).length,
    };
  }, [appointments]);

  const filteredAppointments = useMemo(() => {
    const now = Date.now();

    switch (activeFilter) {
      case "upcoming":
        return appointments.filter(
          (a) =>
            new Date(a.startTime).getTime() > now &&
            ["pending", "confirmed"].includes(a.status)
        );

      case "pending":
        return appointments.filter((a) => a.status === "pending");

      case "completed":
        return appointments.filter((a) => a.status === "completed");

      case "cancelled":
        return appointments.filter(
          (a) => ["cancelled", "rejected"].includes(a.status)
        );

      default:
        return appointments;
    }
  }, [appointments, activeFilter]);

  const handleCancel = async (appointmentId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(appointmentId);

      await api.patch(`/appointments/${appointmentId}/cancel`);

      await fetchAppointments();
    } catch (error: any) {
      alert(
        error.response?.data?.message ||
          "Unable to cancel this appointment."
      );
    } finally {
      setCancellingId(null);
    }
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-NG", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Africa/Lagos",
    });

  const formatTime = (date: string) =>
    new Date(date).toLocaleTimeString("en-NG", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: "Africa/Lagos",
    });

  const statusStyle = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "completed":
        return "bg-blue-100 text-blue-700";
      case "rejected":
        return "bg-red-100 text-red-700";
      case "cancelled":
        return "bg-gray-100 text-gray-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const filters: { key: Filter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "upcoming", label: "Upcoming" },
    { key: "pending", label: "Pending" },
    { key: "completed", label: "Completed" },
    { key: "cancelled", label: "Cancelled" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white px-5 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link to="/">
            <img
              src="/appointee-logo.jpg"
              alt="Appointee"
              className="h-12 w-auto object-contain"
            />
          </Link>

          <Link
            to="/customer/dashboard"
            className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-purple-600"
          >
            <ArrowLeft size={17} />
            Dashboard
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="font-medium text-purple-600">
              Your Bookings
            </p>
            <h1 className="mt-1 text-3xl font-bold text-gray-900">
              My Appointments
            </h1>
            <p className="mt-2 text-gray-500">
              View and manage all the appointments you have booked.
            </p>
          </div>

          <Link
            to="/explore"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-purple-600 px-5 py-3 font-medium text-white hover:bg-purple-700"
          >
            <Search size={18} />
            Book an Appointment
          </Link>
        </div>

        {/* Appointment Summary */}
        <div className="mb-7 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {filters.map((filter) => (
            <button
              key={filter.key}
              onClick={() => setActiveFilter(filter.key)}
              className={`rounded-xl border p-4 text-left transition ${
                activeFilter === filter.key
                  ? "border-purple-500 bg-purple-50"
                  : "border-gray-200 bg-white hover:border-purple-200"
              }`}
            >
              <p className="text-sm text-gray-500">{filter.label}</p>
              <p className="mt-2 text-2xl font-bold text-gray-900">
                {loading ? "..." : counts[filter.key]}
              </p>
            </button>
          ))}
        </div>

        {/* Appointment List */}
        <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {filters.find((f) => f.key === activeFilter)?.label} Appointments
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Your booking history and appointment status.
              </p>
            </div>

            <button
              onClick={fetchAppointments}
              disabled={loading}
              className="flex items-center gap-2 text-sm font-medium text-purple-600 hover:text-purple-800 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>

          {loading && (
            <div className="flex items-center justify-center gap-2 py-12 text-purple-600">
              <Loader2 size={22} className="animate-spin" />
              Loading appointments...
            </div>
          )}

          {!loading && error && (
            <div className="py-10 text-center">
              <p className="text-red-600">{error}</p>
              <button
                onClick={fetchAppointments}
                className="mt-4 font-semibold text-purple-600"
              >
                Try Again
              </button>
            </div>
          )}

          {!loading && !error && filteredAppointments.length === 0 && (
            <div className="py-12 text-center">
              <CalendarDays
                size={45}
                className="mx-auto text-gray-300"
              />
              <h3 className="mt-4 text-lg font-semibold text-gray-800">
                No appointments found
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                {activeFilter === "all"
                  ? "Your bookings will appear here when you make one."
                  : `You don't have any ${activeFilter} appointments.`}
              </p>
              <Link
                to="/explore"
                className="mt-5 inline-flex rounded-lg bg-purple-600 px-5 py-3 font-medium text-white hover:bg-purple-700"
              >
                Explore Services
              </Link>
            </div>
          )}

          {!loading && !error && filteredAppointments.length > 0 && (
            <div className="space-y-5">
              {filteredAppointments.map((appointment) => {
                const address = [
                  appointment.business?.address?.city,
                  appointment.business?.address?.state,
                ].filter(Boolean).join(", ");

                const appointmentTime = new Date(
                  appointment.startTime
                ).getTime();

                const canCancel =
                  ["pending", "confirmed"].includes(appointment.status) &&
                  appointmentTime > Date.now();

                return (
                  <article
                    key={appointment._id}
                    className="rounded-xl border border-gray-200 p-5 transition hover:border-purple-200"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">
                          {appointment.service?.name || "Service unavailable"}
                        </h3>
                        <p className="mt-1 font-medium text-purple-600">
                          {appointment.business?.name || "Business unavailable"}
                        </p>

                        {address && (
                          <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                            <MapPin size={15} />
                            {address}
                          </p>
                        )}
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle(appointment.status)}`}
                      >
                        {appointment.status}
                      </span>
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-4 border-t border-gray-100 pt-5 sm:grid-cols-3">
                      <div>
                        <p className="mb-1 text-xs text-gray-500">
                          Appointment Date
                        </p>
                        <p className="font-medium text-gray-800">
                          {formatDate(appointment.startTime)}
                        </p>
                      </div>

                      <div>
                        <p className="mb-1 text-xs text-gray-500">
                          Appointment Time
                        </p>
                        <p className="flex items-center gap-2 font-medium text-gray-800">
                          <Clock size={15} />
                          {formatTime(appointment.startTime)}
                        </p>
                      </div>

                      <div>
                        <p className="mb-1 text-xs text-gray-500">
                          Price
                        </p>
                        <p className="font-semibold text-gray-900">
                          ₦{Number(appointment.price || 0).toLocaleString("en-NG")}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-sm text-gray-500">
                        Duration: {appointment.service?.duration ?? "—"} minutes
                      </p>

                      {canCancel && (
                        <button
                          onClick={() => handleCancel(appointment._id)}
                          disabled={cancellingId === appointment._id}
                          className="flex items-center gap-2 text-sm font-medium text-red-600 hover:text-red-800 disabled:opacity-50"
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
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default CustomerAppointments;
