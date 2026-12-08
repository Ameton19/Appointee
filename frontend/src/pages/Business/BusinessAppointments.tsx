
import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  CalendarDays,
  Clock,
  User,
  CheckCircle,
  XCircle,
  Loader2,
  Bell,
  RefreshCw,
  ClipboardList,
} from "lucide-react";
import api from "../../services/api";

interface Appointment {
  _id: string;
  customer: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
  };
  service: {
    name: string;
    price: number;
    duration: number;
  };
  appointmentDate: string;
  startTime: string;
  endTime: string;
  price: number;
  notes?: string;
  status: "pending" | "confirmed" | "cancelled" | "rejected" | "completed";
}

type FilterStatus = "all" | "pending" | "confirmed" | "completed" | "cancelled";

const FILTERS: { label: string; value: FilterStatus }[] = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
];

function BusinessAppointments() {
  const { businessId } = useParams();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterStatus>("all");
  const [lastFetched, setLastFetched] = useState<Date | null>(null);

  const fetchAppointments = useCallback(async (showLoader = false) => {
    if (!businessId) {
      setError("Business ID is missing.");
      setLoading(false);
      return;
    }

    try {
      if (showLoader) setLoading(true);
      setError("");

      const response = await api.get(
        `/appointments/business/${businessId}`
      );

      setAppointments(response.data.appointments || []);
      setLastFetched(new Date());
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Failed to load appointments."
      );
    } finally {
      if (showLoader) setLoading(false);
    }
  }, [businessId]);

  useEffect(() => {
    fetchAppointments(true);

    // Refresh appointment data periodically for new bookings.
    const interval = window.setInterval(() => {
      fetchAppointments(false);
    }, 30000);

    return () => window.clearInterval(interval);
  }, [fetchAppointments]);

  const handleStatusUpdate = async (
    appointmentId: string,
    status: "confirmed" | "rejected" | "completed"
  ) => {
    try {
      setUpdatingId(appointmentId);
      setError("");

      await api.patch(`/appointments/${appointmentId}/status`, {
        status,
      });

      await fetchAppointments(false);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Failed to update appointment status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const counts = useMemo(() => {
    const pending = appointments.filter(
      (item) => item.status === "pending"
    ).length;

    const confirmed = appointments.filter(
      (item) => item.status === "confirmed"
    ).length;

    const completed = appointments.filter(
      (item) => item.status === "completed"
    ).length;

    const cancelled = appointments.filter(
      (item) =>
        item.status === "cancelled" || item.status === "rejected"
    ).length;

    return {
      all: appointments.length,
      pending,
      confirmed,
      completed,
      cancelled,
    };
  }, [appointments]);

  const filteredAppointments = useMemo(() => {
    return appointments.filter((appointment) => {
      if (activeFilter === "all") return true;

      if (activeFilter === "cancelled") {
        return (
          appointment.status === "cancelled" ||
          appointment.status === "rejected"
        );
      }

      return appointment.status === activeFilter;
    });
  }, [appointments, activeFilter]);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-NG", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  const formatTime = (time: string) => {
    // Appointment times are stored as business-local HH:mm values.
    // Avoid converting them through the browser's timezone.
    const match = time.match(/^(\d{1,2}):(\d{2})/);

    if (!match) return time;

    const hours = Number(match[1]);
    const minutes = match[2];
    const suffix = hours >= 12 ? "PM" : "AM";
    const displayHours = hours % 12 || 12;

    return `${displayHours}:${minutes} ${suffix}`;
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0,
    }).format(price);

  const statusStyle = (status: Appointment["status"]) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "confirmed":
        return "bg-green-100 text-green-700";
      case "completed":
        return "bg-blue-100 text-blue-700";
      case "cancelled":
      case "rejected":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-6xl">

        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/business/dashboard"
            className="text-sm font-medium text-purple-600 hover:text-purple-700"
          >
            ← Back to Dashboard
          </Link>

          <button
            onClick={() => fetchAppointments(true)}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Appointment Management
            </h1>
            <p className="mt-2 text-gray-500">
              Manage customer bookings, confirmations and completed appointments.
            </p>
          </div>

          {counts.pending > 0 && (
            <div className="flex items-center gap-2 rounded-xl bg-yellow-50 px-4 py-3 text-yellow-800">
              <Bell size={20} />
              <span className="text-sm font-semibold">
                {counts.pending} pending request{counts.pending !== 1 ? "s" : ""}
              </span>
            </div>
          )}
        </div>

        {error && (
          <div className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Statistics */}
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 text-gray-500">
              <ClipboardList size={18} />
              <p className="text-sm font-medium">Total</p>
            </div>
            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              {counts.all}
            </h2>
          </div>

          <div className="rounded-xl border border-yellow-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 text-yellow-600">
              <Bell size={18} />
              <p className="text-sm font-medium">Pending</p>
            </div>
            <h2 className="mt-3 text-3xl font-bold text-yellow-600">
              {counts.pending}
            </h2>
          </div>

          <div className="rounded-xl border border-green-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle size={18} />
              <p className="text-sm font-medium">Confirmed</p>
            </div>
            <h2 className="mt-3 text-3xl font-bold text-green-600">
              {counts.confirmed}
            </h2>
          </div>

          <div className="rounded-xl border border-blue-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 text-blue-600">
              <CalendarDays size={18} />
              <p className="text-sm font-medium">Completed</p>
            </div>
            <h2 className="mt-3 text-3xl font-bold text-blue-600">
              {counts.completed}
            </h2>
          </div>
        </div>

        {/* Appointment Filters */}
        <div className="mt-8 overflow-x-auto">
          <div className="flex min-w-max gap-2 rounded-xl border border-gray-200 bg-white p-2">
            {FILTERS.map((filter) => (
              <button
                key={filter.value}
                onClick={() => setActiveFilter(filter.value)}
                className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                  activeFilter === filter.value
                    ? "bg-purple-600 text-white"
                    : "text-gray-600 hover:bg-purple-50 hover:text-purple-700"
                }`}
              >
                {filter.label}
                <span className="ml-2 opacity-80">
                  {counts[filter.value]}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Appointment List */}
        <div className="mt-6 space-y-5">
          {loading && appointments.length === 0 ? (
            <div className="flex items-center justify-center rounded-xl bg-white py-16">
              <Loader2 className="animate-spin text-purple-600" size={30} />
              <span className="ml-3 text-gray-500">
                Loading appointments...
              </span>
            </div>
          ) : filteredAppointments.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white px-6 py-14 text-center">
              <CalendarDays
                size={42}
                className="mx-auto text-gray-300"
              />
              <h3 className="mt-4 text-lg font-semibold text-gray-800">
                {activeFilter === "all"
                  ? "No appointments yet"
                  : `No ${activeFilter} appointments`}
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                {activeFilter === "all"
                  ? "Customer bookings will appear here."
                  : "Appointments in this category will appear here when available."}
              </p>
            </div>
          ) : (
            filteredAppointments.map((appointment) => (
              <div
                key={appointment._id}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-col justify-between gap-5 sm:flex-row">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-lg font-bold text-gray-900">
                        {appointment.service?.name || "Service unavailable"}
                      </h3>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle(
                          appointment.status
                        )}`}
                      >
                        {appointment.status === "rejected"
                          ? "Rejected"
                          : appointment.status}
                      </span>
                    </div>

                    <div className="mt-4 space-y-2.5 text-sm text-gray-600">
                      <p className="flex items-center gap-2">
                        <User size={16} className="text-purple-600" />
                        {appointment.customer?.firstName}{" "}
                        {appointment.customer?.lastName}
                      </p>

                      <p className="break-all">
                        {appointment.customer?.email}
                      </p>

                      {appointment.customer?.phone && (
                        <p>{appointment.customer.phone}</p>
                      )}

                      <p className="flex items-center gap-2">
                        <CalendarDays size={16} className="text-purple-600" />
                        {formatDate(appointment.appointmentDate)}
                      </p>

                      <p className="flex items-center gap-2">
                        <Clock size={16} className="text-purple-600" />
                        {formatTime(appointment.startTime)}
                        {" - "}
                        {formatTime(appointment.endTime)}
                      </p>
                    </div>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-xl font-bold text-purple-700">
                      {formatPrice(appointment.price)}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Appointment fee
                    </p>
                  </div>
                </div>

                {appointment.notes && (
                  <div className="mt-5 rounded-lg bg-gray-50 p-4 text-sm text-gray-600">
                    <strong>Customer's note:</strong>{" "}
                    {appointment.notes}
                  </div>
                )}

                <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-gray-100 pt-4">
                  {appointment.status === "pending" && (
                    <>
                      <button
                        onClick={() =>
                          handleStatusUpdate(appointment._id, "confirmed")
                        }
                        disabled={updatingId === appointment._id}
                        className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        {updatingId === appointment._id ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <CheckCircle size={16} />
                        )}
                        Confirm Appointment
                      </button>

                      <button
                        onClick={() =>
                          handleStatusUpdate(appointment._id, "rejected")
                        }
                        disabled={updatingId === appointment._id}
                        className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        <XCircle size={16} />
                        Reject
                      </button>
                    </>
                  )}

                  {appointment.status === "confirmed" && (
                    <button
                      onClick={() =>
                        handleStatusUpdate(appointment._id, "completed")
                      }
                      disabled={updatingId === appointment._id}
                      className="flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-50"
                    >
                      {updatingId === appointment._id ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <CheckCircle size={16} />
                      )}
                      Mark as Completed
                    </button>
                  )}

                  {appointment.status === "completed" && (
                    <span className="flex items-center gap-2 text-sm font-medium text-blue-600">
                      <CheckCircle size={17} />
                      Appointment completed
                    </span>
                  )}

                  {(appointment.status === "cancelled" ||
                    appointment.status === "rejected") && (
                    <span className="flex items-center gap-2 text-sm font-medium text-red-600">
                      <XCircle size={17} />
                      This appointment is closed
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        <p className="mt-6 text-center text-xs text-gray-400">
          {lastFetched
            ? `Last updated at ${lastFetched.toLocaleTimeString("en-NG")}`
            : "Appointment information"}
          {" · "}
          Automatically checks for new bookings every 30 seconds.
        </p>
      </div>
    </div>
  );
}

export default BusinessAppointments;
