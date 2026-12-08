
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  LogOut,
  Settings,
  UserRound,
  Save,
  X,
  Loader2,
  User,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

interface CustomerProfile {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

function CustomerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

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

  // Load customer profile
  const openProfile = async () => {
    setShowProfile(true);
    setProfileError("");
    setProfileSuccess("");
    setProfileLoading(true);

    try {
      const response = await api.get("/auth/profile");

      const customer =
        response.data.user ||
        response.data.profile ||
        response.data;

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
        response.data.user ||
        response.data.profile ||
        response.data;

      setProfile({
        firstName: updatedUser.firstName || profile.firstName,
        lastName: updatedUser.lastName || profile.lastName,
        email: updatedUser.email || profile.email,
        phone: updatedUser.phone || profile.phone,
      });

      setProfileSuccess(
        "Your profile has been updated successfully."
      );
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
              Welcome to Appointee. Discover services and manage your account.
            </p>
          </div>

          <Link
            to="/explore"
            className="inline-flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-5 py-3 rounded-lg font-medium transition"
          >
            <Search size={18} />
            Explore Services
          </Link>
        </div>

        {/* Dashboard Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Explore Services */}
          <div className="bg-white rounded-xl border border-gray-200 p-7">
            <div className="bg-purple-100 text-purple-600 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <Search size={24} />
            </div>

            <h2 className="text-xl font-bold text-gray-900">
              Discover Services
            </h2>

            <p className="text-gray-500 text-sm mt-2 mb-5">
              Find businesses and services that match your needs.
              Explore available providers and book your next appointment.
            </p>

            <Link
              to="/explore"
              className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-5 py-3 rounded-lg font-medium transition"
            >
              Explore Services
            </Link>
          </div>

          {/* Manage Profile */}
          <div className="bg-white rounded-xl border border-gray-200 p-7">
            <div className="bg-green-100 text-green-600 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <UserRound size={24} />
            </div>

            <h2 className="text-xl font-bold text-gray-900">
              Manage Your Profile
            </h2>

            <p className="text-gray-500 text-sm mt-2 mb-5">
              Keep your personal information up to date,
              including your name, email address and phone number.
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
                <form
                  onSubmit={handleProfileUpdate}
                  className="space-y-5"
                >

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

export default CustomerDashboard;
