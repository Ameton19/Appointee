
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Bell,
  CheckCheck,
  UserPlus,
  Building2,
  CalendarCheck,
  ShieldCheck,
  RefreshCw,
  Clock,
} from "lucide-react";
import api from "../../services/api";

interface Notification {
  _id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);

  const fetchNotifications = async () => {
    try {
      setError("");

      const response = await api.get("/admin/notifications");

      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unreadCount || 0);
    } catch (err: any) {
      console.error("Notification loading error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load notifications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (notificationId: string) => {
    try {
      await api.patch(
        `/admin/notifications/${notificationId}/read`
      );

      setNotifications((previous) =>
        previous.map((notification) =>
          notification._id === notificationId
            ? { ...notification, isRead: true }
            : notification
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (err: any) {
      console.error("Mark notification as read error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to update notification."
      );
    }
  };

  const markAllAsRead = async () => {
    if (unreadCount === 0) return;

    try {
      setUpdating(true);
      setError("");

      await api.patch("/admin/notifications/read-all");

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          isRead: true,
        }))
      );

      setUnreadCount(0);
    } catch (err: any) {
      console.error("Mark all notifications error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to update notifications."
      );
    } finally {
      setUpdating(false);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "new_user":
        return <UserPlus size={21} />;

      case "new_business":
        return <Building2 size={21} />;

      case "new_appointment":
        return <CalendarCheck size={21} />;

      case "business_status":
        return <ShieldCheck size={21} />;

      default:
        return <Bell size={21} />;
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString("en-NG", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Africa/Lagos",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="mx-auto max-w-5xl">

        <Link
          to="/admin/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-purple-700 hover:text-purple-900"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        {/* PAGE HEADER */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-purple-100 p-3 text-purple-700">
              <Bell size={28} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Notifications
              </h1>

              <p className="text-sm text-gray-500">
                Stay updated on important Appointee activities.
              </p>
            </div>
          </div>

          <button
            onClick={fetchNotifications}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* SUMMARY */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">
              Total Notifications
            </p>

            <p className="mt-2 text-3xl font-bold text-gray-900">
              {notifications.length}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">
              Unread Notifications
            </p>

            <p className="mt-2 text-3xl font-bold text-purple-700">
              {unreadCount}
            </p>
          </div>
        </div>

        {/* NOTIFICATION LIST HEADER */}
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className="text-lg font-semibold text-gray-900">
            Recent Activity
          </h2>

          <button
            onClick={markAllAsRead}
            disabled={unreadCount === 0 || updating}
            className="inline-flex items-center gap-2 text-sm font-medium text-purple-700 hover:text-purple-900 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CheckCheck size={17} />
            {updating ? "Updating..." : "Mark all as read"}
          </button>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* LOADING */}
        {loading ? (
          <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
            <p className="text-gray-500">
              Loading notifications...
            </p>
          </div>
        ) : notifications.length === 0 ? (
          /* EMPTY STATE */
          <div className="rounded-xl border border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-purple-100 text-purple-700">
              <Bell size={30} />
            </div>

            <h3 className="text-lg font-semibold text-gray-900">
              No notifications yet
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Important platform activities will appear here.
            </p>
          </div>
        ) : (
          /* NOTIFICATIONS */
          <div className="space-y-3">
            {notifications.map((notification) => (
              <div
                key={notification._id}
                className={`rounded-xl border p-5 shadow-sm transition ${
                  notification.isRead
                    ? "border-gray-200 bg-white"
                    : "border-purple-200 bg-purple-50"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="rounded-lg bg-white p-3 text-purple-700 shadow-sm">
                    {getNotificationIcon(notification.type)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-gray-900">
                        {notification.title}
                      </h3>

                      {!notification.isRead && (
                        <span className="rounded-full bg-purple-100 px-2.5 py-1 text-xs font-medium text-purple-700">
                          New
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-sm leading-6 text-gray-600">
                      {notification.message}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 text-xs text-gray-500">
                        <Clock size={14} />
                        {formatDate(notification.createdAt)}
                      </span>

                      {!notification.isRead && (
                        <button
                          onClick={() =>
                            markAsRead(notification._id)
                          }
                          className="text-sm font-medium text-purple-700 hover:text-purple-900"
                        >
                          Mark as read
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

export default Notifications;
