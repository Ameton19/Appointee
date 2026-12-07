
import { useCallback, useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  CalendarDays,
  Clock,
  User,
  CheckCircle,
  XCircle,
  Loader2,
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
 
function BusinessAppointments() {
  const { businessId } = useParams();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const totalAppointments = appointments.length;

const pendingAppointments = appointments.filter(
  (appointment) => appointment.status === "pending"
).length;

const confirmedAppointments = appointments.filter(
  (appointment) => appointment.status === "confirmed"
).length;

const completedAppointments = appointments.filter(
  (appointment) => appointment.status === "completed"
).length;

  const fetchAppointments = useCallback(async () => {
    if (!businessId) {
      setError("Business ID is missing.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/appointments/business/${businessId}`
      );

      setAppointments(response.data.appointments || []);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        "Failed to load appointments."
      );
    } finally {
      setLoading(false);
    }
  }, [businessId]);

  useEffect(() => {
    fetchAppointments();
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

      await fetchAppointments();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        "Failed to update appointment status."
      );
    } finally {
      setUpdatingId(null);
    }
  };


  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="mx-auto max-w-6xl">
        {loading && (
    <div className="flex items-center justify-center py-12">
    <Loader2 className="animate-spin text-purple-600" size={32} />
    <span className="ml-3 text-gray-500">
      Loading appointments...
    </span>
    </div>
    )}

    {error && (
    <div className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-600">
    {error}
    </div>
    )}
        <Link
          to="/business/dashboard"
          className="text-sm font-medium text-purple-600 hover:text-purple-700"
        >
          ← Back to Dashboard
        </Link>

        <div className="mt-6">
          <h1 className="text-3xl font-bold text-gray-900">
            Appointments
          </h1>

          <p className="mt-2 text-gray-500">
            Manage appointments booked with your business.
          </p>
        </div>

        {/* Appointment Statistics */}
<div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

  {/* Total Appointments */}
  <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
    <p className="text-sm font-medium text-gray-500">
      Total Appointments
    </p>
    <h2 className="mt-2 text-3xl font-bold text-gray-900">
      {totalAppointments}
    </h2>
  </div>

  {/* Pending Appointments */}
  <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
    <p className="text-sm font-medium text-gray-500">
      Pending
    </p>
    <h2 className="mt-2 text-3xl font-bold text-yellow-600">
      {pendingAppointments}
    </h2>
  </div>

  {/* Confirmed Appointments */}
  <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
    <p className="text-sm font-medium text-gray-500">
      Confirmed
    </p>
    <h2 className="mt-2 text-3xl font-bold text-green-600">
      {confirmedAppointments}
    </h2>
  </div>

  {/* Completed Appointments */}
  <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
    <p className="text-sm font-medium text-gray-500">
      Completed
    </p>
    <h2 className="mt-2 text-3xl font-bold text-purple-600">
      {completedAppointments}
    </h2>
  </div>

</div>

{/* Appointment List */}
<div className="mt-8 space-y-5">
  {!loading && appointments.length === 0 && (
    <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
      <CalendarDays
        size={40}
        className="mx-auto text-gray-400"
      />
      <h3 className="mt-4 text-lg font-semibold text-gray-800">
        No appointments yet
      </h3>
      <p className="mt-2 text-sm text-gray-500">
        Customer bookings will appear here.
      </p>
    </div>
  )}

  {appointments.map((appointment) => (
    <div
      key={appointment._id}
      className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row">
        <div>
          <h3 className="text-lg font-bold text-gray-900">
            {appointment.service?.name || "Service unavailable"}
          </h3>

          <div className="mt-3 space-y-2 text-sm text-gray-600">
            <p className="flex items-center gap-2">
              <User size={16} />
              {appointment.customer?.firstName}{" "}
              {appointment.customer?.lastName}
            </p>

            <p>{appointment.customer?.email}</p>

            {appointment.customer?.phone && (
              <p>{appointment.customer.phone}</p>
            )}

            <p className="flex items-center gap-2">
              <CalendarDays size={16} />
              {new Date(
                appointment.appointmentDate
              ).toLocaleDateString("en-NG", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>

            <p className="flex items-center gap-2">
              <Clock size={16} />
              {new Date(
                appointment.startTime
              ).toLocaleTimeString("en-NG", {
                hour: "numeric",
                minute: "2-digit",
              })}
              {" - "}
              {new Date(
                appointment.endTime
              ).toLocaleTimeString("en-NG", {
                hour: "numeric",
                minute: "2-digit",
              })}
            </p>
          </div>
        </div>

        <div className="sm:text-right">
          <p className="text-lg font-bold text-purple-700">
            {new Intl.NumberFormat("en-NG", {
              style: "currency",
              currency: "NGN",
              maximumFractionDigits: 0,
            }).format(appointment.price)}
          </p>

          <span
            className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ${
              appointment.status === "confirmed"
                ? "bg-green-100 text-green-700"
                : appointment.status === "pending"
                ? "bg-yellow-100 text-yellow-700"
                : appointment.status === "completed"
                ? "bg-blue-100 text-blue-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {appointment.status}
          </span>
        </div>
      </div>

      {appointment.notes && (
        <div className="mt-4 rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
          <strong>Customer's note:</strong> {appointment.notes}
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-3 border-t border-gray-100 pt-4">
        {appointment.status === "pending" && (
          <>
            <button
              onClick={() =>
                handleStatusUpdate(appointment._id, "confirmed")
              }
              disabled={updatingId === appointment._id}
              className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
            >
              <CheckCircle size={16} />
              Confirm
            </button>

            <button
              onClick={() =>
                handleStatusUpdate(appointment._id, "rejected")
              }
              disabled={updatingId === appointment._id}
              className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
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
            className="flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 disabled:opacity-50"
          >
            <CheckCircle size={16} />
            Mark as Completed
          </button>
        )}

        {updatingId === appointment._id && (
          <span className="flex items-center gap-2 text-sm text-gray-500">
            <Loader2 size={16} className="animate-spin" />
            Updating...
          </span>
        )}
      </div>
    </div>
  ))}
</div>

      </div>
    </div>
  );
}

export default BusinessAppointments;
