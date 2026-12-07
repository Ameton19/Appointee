
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle,
  Clock,
  XCircle,
  TrendingUp,
  BarChart3,
  Banknote,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import api from "../../services/api";

interface MonthlyAnalytics {
  _id: string;
  totalBookings: number;
  revenue: number;
}

interface Analytics {
  totalAppointments: number;
  completedAppointments: number;
  pendingAppointments: number;
  confirmedAppointments: number;
  cancelledAppointments: number;
  rejectedAppointments: number;
  totalRevenue: number;
  monthlyAnalytics: MonthlyAnalytics[];
}

function PlatformAnalytics() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await api.get("/admin/analytics");
        setAnalytics(response.data.analytics);
      } catch (err) {
        console.error("Analytics loading error:", err);
        setError("Unable to load platform analytics.");
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const formatCurrency = (amount: number) =>
    `₦${amount.toLocaleString("en-NG")}`;

  const formatMonth = (month: string) => {
    const [year, monthNumber] = month.split("-");
    return new Date(Number(year), Number(monthNumber) - 1)
      .toLocaleDateString("en-NG", { month: "short", year: "2-digit" });
  };

  const statCards = analytics
    ? [
        {
          title: "Total Appointments",
          value: analytics.totalAppointments.toLocaleString("en-NG"),
          icon: <CalendarDays size={24} />,
          color: "bg-purple-100 text-purple-600",
        },
        {
          title: "Completed Appointments",
          value: analytics.completedAppointments.toLocaleString("en-NG"),
          icon: <CheckCircle size={24} />,
          color: "bg-green-100 text-green-600",
        },
        {
          title: "Pending Appointments",
          value: analytics.pendingAppointments.toLocaleString("en-NG"),
          icon: <Clock size={24} />,
          color: "bg-yellow-100 text-yellow-600",
        },
        {
          title: "Total Revenue",
          value: formatCurrency(analytics.totalRevenue),
          icon: <Banknote size={24} />,
          color: "bg-blue-100 text-blue-600",
        },
      ]
    : [];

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

        <div className="mb-8">
          <div className="mb-3 flex items-center gap-3">
            <div className="rounded-xl bg-purple-100 p-3 text-purple-700">
              <TrendingUp size={26} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                Platform Analytics
              </h1>
              <p className="text-sm text-gray-500">
                Monitor Appointee's growth and performance.
              </p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="rounded-xl bg-white p-10 text-center text-gray-500 shadow-sm">
            Loading platform analytics...
          </div>
        ) : error ? (
          <div className="rounded-xl bg-white p-10 text-center text-red-600 shadow-sm">
            {error}
          </div>
        ) : analytics ? (
          <>
            <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {statCards.map((card) => (
                <div
                  key={card.title}
                  className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
                >
                  <div
                    className={`mb-4 flex h-12 w-12 items-center justify-center rounded-lg ${card.color}`}
                  >
                    {card.icon}
                  </div>
                  <p className="text-sm text-gray-500">{card.title}</p>
                  <h2 className="mt-2 text-2xl font-bold text-gray-900">
                    {card.value}
                  </h2>
                </div>
              ))}
            </div>

            <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="mb-6 flex items-center gap-2">
                  <BarChart3 className="text-purple-600" size={22} />
                  <h2 className="text-lg font-semibold text-gray-900">
                    Monthly Bookings
                  </h2>
                </div>

                {analytics.monthlyAnalytics.length === 0 ? (
                  <p className="py-12 text-center text-gray-500">
                    No booking data available yet.
                  </p>
                ) : (
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={analytics.monthlyAnalytics.map((item) => ({
                          ...item,
                          month: formatMonth(item._id),
                        }))}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Bar
                          dataKey="totalBookings"
                          name="Bookings"
                          fill="#9333ea"
                          radius={[5, 5, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="mb-6 flex items-center gap-2">
                  <TrendingUp className="text-green-600" size={22} />
                  <h2 className="text-lg font-semibold text-gray-900">
                    Monthly Revenue
                  </h2>
                </div>

                {analytics.monthlyAnalytics.length === 0 ? (
                  <p className="py-12 text-center text-gray-500">
                    No revenue data available yet.
                  </p>
                ) : (
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={analytics.monthlyAnalytics.map((item) => ({
                          ...item,
                          month: formatMonth(item._id),
                        }))}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip
                          formatter={(value) => formatCurrency(Number(value))}
                        />
                        <Bar
                          dataKey="revenue"
                          name="Revenue"
                          fill="#16a34a"
                          radius={[5, 5, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-lg font-semibold text-gray-900">
                Appointment Status Breakdown
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    label: "Confirmed",
                    value: analytics.confirmedAppointments,
                    icon: <CheckCircle size={20} />,
                    color: "text-green-600 bg-green-50",
                  },
                  {
                    label: "Cancelled",
                    value: analytics.cancelledAppointments,
                    icon: <XCircle size={20} />,
                    color: "text-red-600 bg-red-50",
                  },
                  {
                    label: "Rejected",
                    value: analytics.rejectedAppointments,
                    icon: <XCircle size={20} />,
                    color: "text-gray-600 bg-gray-100",
                  },
                  {
                    label: "Completed",
                    value: analytics.completedAppointments,
                    icon: <CheckCircle size={20} />,
                    color: "text-blue-600 bg-blue-50",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center gap-3 rounded-lg border border-gray-100 p-4"
                  >
                    <div className={`rounded-lg p-3 ${item.color}`}>
                      {item.icon}
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">{item.label}</p>
                      <p className="text-xl font-bold text-gray-900">
                        {item.value}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}

export default PlatformAnalytics;
