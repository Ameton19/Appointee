
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, ArrowLeft, CalendarDays } from "lucide-react";
import api from "../../services/api";

interface Appointment {
  _id: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  price: number;
  status: "pending" | "confirmed" | "cancelled" | "completed" | "rejected";
  notes?: string;
  customer?: {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
  };
  business?: {
    name?: string;
    category?: string;
  };
  service?: {
    name?: string;
    price?: number;
    duration?: number;
  };
}

function ManageAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const response = await api.get("/admin/appointments");
        setAppointments(response.data.appointments || []);
      } catch (err) {
        console.error("Unable to fetch appointments:", err);
        setError("Unable to load appointments. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  const filteredAppointments = useMemo(() => {
    return appointments.filter((appointment) => {
      const customerName = `${appointment.customer?.firstName || ""} ${
        appointment.customer?.lastName || ""
      }`.toLowerCase();

      const businessName = (appointment.business?.name || "").toLowerCase();
      const serviceName = (appointment.service?.name || "").toLowerCase();
      const customerEmail = (appointment.customer?.email || "").toLowerCase();

      const searchTerm = search.toLowerCase();

      const matchesSearch =
        customerName.includes(searchTerm) ||
        businessName.includes(searchTerm) ||
        serviceName.includes(searchTerm) ||
        customerEmail.includes(searchTerm);

      const matchesStatus =
        statusFilter === "all" || appointment.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [appointments, search, statusFilter]);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-NG", {
      timeZone: "Africa/Lagos",
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const formatTime = (date: string) =>
    new Date(date).toLocaleTimeString("en-NG", {
      timeZone: "Africa/Lagos",
      hour: "numeric",
      minute: "2-digit",
    });

  const statusStyles: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    confirmed: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
    completed: "bg-blue-100 text-blue-700",
    rejected: "bg-gray-100 text-gray-700",
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          to="/admin/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-purple-700 hover:text-purple-900"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="mb-8 flex items-center gap-3">
          <div className="rounded-xl bg-purple-100 p-3 text-purple-700">
            <CalendarDays size={26} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              Manage Appointments
            </h1>
            <p className="text-sm text-gray-500">
              Monitor all appointments booked on Appointee.
            </p>
          </div>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Total Appointments</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {appointments.length}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Matching Appointments</p>
            <p className="mt-2 text-3xl font-bold text-purple-700">
              {filteredAppointments.length}
            </p>
          </div>
        </div>

        <div className="mb-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={19}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer, business or service..."
              className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-10 pr-4 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-purple-500"
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
            <option value="completed">Completed</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {loading ? (
          <div className="rounded-xl bg-white p-10 text-center text-gray-500 shadow-sm">
            Loading appointments...
          </div>
        ) : error ? (
          <div className="rounded-xl bg-white p-10 text-center text-red-600 shadow-sm">
            {error}
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <CalendarDays
              size={40}
              className="mx-auto mb-3 text-gray-300"
            />
            <p className="font-semibold text-gray-700">
              No appointments found
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Appointments matching your search will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
            <table className="min-w-[1050px] w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-5 py-4 font-semibold">Customer</th>
                  <th className="px-5 py-4 font-semibold">Business</th>
                  <th className="px-5 py-4 font-semibold">Service</th>
                  <th className="px-5 py-4 font-semibold">Date & Time</th>
                  <th className="px-5 py-4 font-semibold">Price</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredAppointments.map((appointment) => (
                  <tr key={appointment._id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-900">
                        {appointment.customer
                          ? `${appointment.customer.firstName || ""} ${
                              appointment.customer.lastName || ""
                            }`.trim()
                          : "Unknown customer"}
                      </p>
                      <p className="text-xs text-gray-500">
                        {appointment.customer?.email || "No email"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-gray-700">
                      {appointment.business?.name || "Unknown business"}
                    </td>

                    <td className="px-5 py-4 text-gray-700">
                      {appointment.service?.name || "Unknown service"}
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-800">
                        {formatDate(appointment.appointmentDate)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatTime(appointment.startTime)} –{" "}
                        {formatTime(appointment.endTime)}
                      </p>
                    </td>

                    <td className="px-5 py-4 font-semibold text-gray-900">
                      ₦{appointment.price.toLocaleString("en-NG")}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                          statusStyles[appointment.status] ||
                          "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {appointment.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default ManageAppointments;
