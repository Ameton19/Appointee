
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  ClipboardList,
  Clock,
  Plus,
  LogOut,
  Settings,
  Bell,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

import {
  enablePushNotifications,
  disablePushNotifications,
  isPushNotificationSupported,
} from "../../services/pushNotificationService";

interface Business {
  _id: string;
  name: string;
}

const BusinessDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loadingBusinesses, setLoadingBusinesses] = useState(true);

  const [notificationLoading, setNotificationLoading] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState("");
  const [notificationError, setNotificationError] = useState("");

  const [notificationsEnabled, setNotificationsEnabled] = useState(
    typeof Notification !== "undefined" &&
      Notification.permission === "granted"
  );

  useEffect(() => {
    const fetchBusinesses = async () => {
      try {
        const response = await api.get("/business/my-businesses");

        setBusinesses(
          response.data.businesses || response.data.data || []
        );
      } catch (error) {
        console.error("Error fetching businesses:", error);
      } finally {
        setLoadingBusinesses(false);
      }
    };

    fetchBusinesses();
  }, []);

  const handleEnableNotifications = async () => {
    setNotificationLoading(true);
    setNotificationMessage("");
    setNotificationError("");

    try {
      if (!isPushNotificationSupported()) {
        throw new Error(
          "Your browser does not support push notifications."
        );
      }

      const message = await enablePushNotifications();

      setNotificationsEnabled(true);
      setNotificationMessage(message);
    } catch (error) {
      setNotificationError(
        error instanceof Error
          ? error.message
          : "Unable to enable notifications."
      );
    } finally {
      setNotificationLoading(false);
    }
  };

  const handleDisableNotifications = async () => {
    setNotificationLoading(true);
    setNotificationMessage("");
    setNotificationError("");

    try {
      const message = await disablePushNotifications();

      setNotificationsEnabled(false);
      setNotificationMessage(message);
    } catch (error) {
      setNotificationError(
        error instanceof Error
          ? error.message
          : "Unable to disable notifications."
      );
    } finally {
      setNotificationLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

 const handleManageServices = () => {
  if (businesses.length === 0) {
    alert("Please register a business first.");
    return;
  }

  navigate(`/business/${businesses[0]._id}/services`);
};

 const handleAppointments = () => {
  if (businesses.length === 0) {
    alert("Please register a business first.");
    return;
  }

  navigate(`/business/${businesses[0]._id}/appointments`);
};

  const handleWorkingHours = () => {
  if (businesses.length === 0) {
    alert("Please register a business first.");
    return;
  }

  navigate(`/business/${businesses[0]._id}/working-hours`);
};

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <Link to="/" className="flex items-center gap-2">
            <img
              src="/appointee-logo.jpg"
              alt="Appointee"
              className="h-10 w-10 object-contain"
            />
            <span className="text-xl font-bold text-purple-700">
              Appointee
            </span>
          </Link>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-gray-600 hover:text-red-600 transition cursor-pointer"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Business Dashboard
          </h1>

          <p className="text-gray-600 mt-2">
            Welcome back, {user?.firstName || "Business Owner"}.
            Manage your businesses, services and appointments from here.
          </p>
        </div>

        {/* Dashboard Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <button
  onClick={() => navigate("/business/my-businesses")}
  className="bg-white rounded-xl border border-gray-200 p-6 text-left hover:shadow-md transition cursor-pointer w-full"
>
  <div className="bg-purple-100 text-purple-600 p-3 rounded-lg w-fit mb-4">
    <BriefcaseBusiness size={24} />
  </div>

  <h3 className="text-gray-500 text-sm font-medium">
    My Businesses
  </h3>

  <p className="text-3xl font-bold text-gray-900 mt-2">
    {loadingBusinesses ? "..." : businesses.length}
  </p>

  <p className="text-sm text-purple-600 font-medium mt-3">
    View your businesses →
  </p>
</button>

          <button
            onClick={handleAppointments}
            className="bg-white rounded-xl border border-gray-200 p-6 text-left hover:shadow-md transition cursor-pointer"
          >
            <div className="bg-blue-100 text-blue-600 p-3 rounded-lg w-fit mb-4">
              <ClipboardList size={24} />
            </div>

            <h3 className="text-gray-500 text-sm font-medium">
              Appointments
            </h3>

            <p className="text-sm text-purple-600 font-medium mt-3">
              View and manage appointments →
            </p>
          </button>

          <button
            onClick={handleWorkingHours}
            className="bg-white rounded-xl border border-gray-200 p-6 text-left hover:shadow-md transition cursor-pointer"
          >
            <div className="bg-green-100 text-green-600 p-3 rounded-lg w-fit mb-4">
              <Clock size={24} />
            </div>

            <h3 className="text-gray-500 text-sm font-medium">
              Working Hours
            </h3>

            <p className="text-sm text-purple-600 font-medium mt-3">
              Manage your availability →
            </p>
          </button>
        </div>

        {/* Phone Notifications */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-purple-100 text-purple-600 w-12 h-12 rounded-lg flex items-center justify-center">
              <Bell size={24} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Phone Notifications
              </h2>

              <p className="text-sm text-gray-500">
                Receive alerts when customers make new bookings.
              </p>
            </div>
          </div>

          <p className="text-sm text-gray-600 mb-4">
            Enable notifications to receive appointment alerts on this device.
          </p>

          {notificationMessage && (
            <p className="text-sm text-green-600 mb-4">
              {notificationMessage}
            </p>
          )}

          {notificationError && (
            <p className="text-sm text-red-600 mb-4">
              {notificationError}
            </p>
          )}

          <button
            type="button"
            onClick={
              notificationsEnabled
                ? handleDisableNotifications
                : handleEnableNotifications
            }
            disabled={notificationLoading}
            className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-3 rounded-lg font-medium transition cursor-pointer disabled:opacity-50"
          >
            {notificationLoading
              ? "Please wait..."
              : notificationsEnabled
                ? "Disable Notifications"
                : "Enable Notifications"}
          </button>
        </div>

        {/* Business Management */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Business Management
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                Manage your business operations.
              </p>
            </div>

            <button
              onClick={() => navigate("/business/register")}
              className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition cursor-pointer"
            >
              <Plus size={18} />
              Register Business
            </button>
          </div>

          {loadingBusinesses ? (
            <p className="text-gray-500">Loading your businesses...</p>
          ) : businesses.length === 0 ? (
            <div className="text-center py-8">
              <BriefcaseBusiness
                size={40}
                className="mx-auto text-gray-300 mb-3"
              />

              <p className="text-gray-600 mb-4">
                You have not registered a business yet.
              </p>

              <button
                onClick={() => navigate("/business/register")}
                className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2 rounded-lg transition cursor-pointer"
              >
                Register Your First Business
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {businesses.map((business) => (
                <div
                  key={business._id}
                  className="flex justify-between items-center border border-gray-100 rounded-lg p-4"
                >
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {business.name}
                    </h3>

                    <p className="text-sm text-gray-500">
                      Business account
                    </p>
                  </div>

                  <button
                    onClick={handleManageServices}
                    className="text-purple-600 hover:text-purple-800 font-medium text-sm cursor-pointer"
                  >
                    Manage Services →
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
            <button
              onClick={handleManageServices}
              className="border border-gray-200 rounded-lg p-5 text-left hover:border-purple-400 hover:shadow-sm transition cursor-pointer"
            >
              <BriefcaseBusiness
                size={22}
                className="text-purple-600 mb-3"
              />

              <h3 className="font-semibold text-gray-900">
                Manage Services
              </h3>

              <p className="text-sm text-gray-500 mt-1">
                Add, edit and manage your services.
              </p>
            </button>

            <button
              onClick={handleWorkingHours}
              className="border border-gray-200 rounded-lg p-5 text-left hover:border-purple-400 hover:shadow-sm transition cursor-pointer"
            >
              <Clock size={22} className="text-purple-600 mb-3" />

              <h3 className="font-semibold text-gray-900">
                Manage Working Hours
              </h3>

              <p className="text-sm text-gray-500 mt-1">
                Set your business availability.
              </p>
            </button>

            <button
              onClick={() => navigate("/business/my-businesses")}
              className="border border-gray-200 rounded-lg p-5 text-left hover:border-purple-400 hover:shadow-sm transition cursor-pointer"
            >
              <Settings size={22} className="text-purple-600 mb-3" />

              <h3 className="font-semibold text-gray-900">
                Business Settings
              </h3>

              <p className="text-sm text-gray-500 mt-1">
                View and manage your business details.
              </p>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default BusinessDashboard;
