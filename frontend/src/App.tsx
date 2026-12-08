
import { Routes, Route, Link, useNavigate } from "react-router-dom";

import { useAuth } from "./context/AuthContext";

import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import BottomNavigation from "./components/layout/BottomNavigation";

import Home from "./pages/Home/Home";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import ForgotPassword from "./pages/Auth/ForgotPassword";
import ResetPassword from "./pages/Auth/ResetPassword";

import ProtectedRoute from "./components/common/ProtectedRoute";
import CustomerDashboard from "./pages/Customer/CustomerDashboard";
import CustomerAppointments from "./pages/Customer/CustomerAppointments";
import BusinessDashboard from "./pages/Business/BusinessDashboard";
import RegisterBusiness from "./pages/Business/RegisterBusiness";
import MyBusinesses from "./pages/Business/MyBusinesses";
import ManageServices from "./pages/Business/ManageServices";
import WorkingHours from "./pages/Business/WorkingHours";
import BusinessAppointments from "./pages/Business/BusinessAppointments";
import BusinessDetails from "./pages/Public/BusinessDetails";
import ExploreServices from "./pages/Explore/ExploreServices";
import BookAppointment from "./pages/Booking/BookAppointment";
import AdminDashboard from "./pages/Admin/AdminDashboard";
import ManageBusinesses from "./pages/Admin/ManageBusinesses";
import ManageUsers from "./pages/Admin/ManageUsers";
import ManageAppointments from "./pages/Admin/ManageAppointments";
import PlatformAnalytics from "./pages/Admin/PlatformAnalytics";
import AdminSettings from "./pages/Admin/AdminSettings";
import Security from "./pages/Admin/Security";
import Notifications from "./pages/Admin/Notifications";

// ACCOUNT PAGE
function AccountPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50 px-5 py-10">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8">
          <p className="font-medium text-purple-600">Your Profile</p>
          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Account
          </h1>
          <p className="mt-2 text-gray-500">
            Manage your Appointee account.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4 border-b border-gray-100 pb-6">
            {user?.profileImage ? (
              <img
                src={user.profileImage}
                alt="Profile"
                className="h-16 w-16 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-purple-100 text-2xl font-bold text-purple-700">
                {user?.firstName?.charAt(0).toUpperCase()}
              </div>
            )}

            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {user?.firstName} {user?.lastName}
              </h2>
              <p className="text-sm capitalize text-purple-600">
                {user?.role} account
              </p>
            </div>
          </div>

          <div className="space-y-5 py-6">
            <div>
              <p className="text-sm text-gray-500">First Name</p>
              <p className="mt-1 font-semibold text-gray-900">
                {user?.firstName}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Last Name</p>
              <p className="mt-1 font-semibold text-gray-900">
                {user?.lastName}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Email Address</p>
              <p className="mt-1 font-semibold text-gray-900">
                {user?.email}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Account Type</p>
              <p className="mt-1 font-semibold capitalize text-gray-900">
                {user?.role}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-gray-100 pt-6">
            {user?.role === "business" && (
              <Link
                to="/business/my-businesses"
                className="rounded-xl bg-purple-600 px-5 py-3 text-center font-semibold text-white hover:bg-purple-700"
              >
                Manage My Businesses
              </Link>
            )}

            <button
              onClick={handleLogout}
              className="rounded-xl border border-red-200 px-5 py-3 font-semibold text-red-600 transition hover:bg-red-50"
            >
              Log Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <>
      <div className="min-h-screen pb-24">

        <Routes>
          {/* HOMEPAGE */}
          <Route
            path="/"
            element={
              <>
                <Navbar />
                <Home />
                <Footer />
              </>
            }
          />

          {/* PUBLIC BUSINESS DETAILS */}
          <Route
            path="/business/:businessId"
            element={
              <>
                <BusinessDetails />
              </>
            }
          />

          {/* AUTHENTICATION */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          {/* ACCOUNT */}
          <Route
            path="/account"
            element={
              <ProtectedRoute
                allowedRoles={["customer", "business", "admin"]}
              >
                <AccountPage />
              </ProtectedRoute>
            }
          />

          {/* CUSTOMER DASHBOARD */}
          <Route
            path="/customer/dashboard"
            element={
              <ProtectedRoute allowedRoles={["customer"]}>
                <CustomerDashboard />
              </ProtectedRoute>
            }
          />

          {/* CUSTOMER APPOINTMENTS */}
<Route
  path="/customer/appointments"
  element={
    <ProtectedRoute allowedRoles={["customer"]}>
      <CustomerAppointments />
    </ProtectedRoute>
  }
/>

          {/* BUSINESS REGISTRATION */}
          <Route
            path="/business/register"
            element={
              <ProtectedRoute allowedRoles={["business"]}>
                <RegisterBusiness />
              </ProtectedRoute>
            }
          />

          {/* MY BUSINESSES */}
          <Route
            path="/business/my-businesses"
            element={
              <ProtectedRoute allowedRoles={["business"]}>
                <MyBusinesses />
              </ProtectedRoute>
            }
          />

          {/* MANAGE SERVICES */}
          <Route
            path="/business/:businessId/services"
            element={
              <ProtectedRoute allowedRoles={["business"]}>
                <ManageServices />
              </ProtectedRoute>
            }
          />

          {/* WORKING HOURS */}
          <Route
            path="/business/:businessId/working-hours"
            element={
              <ProtectedRoute allowedRoles={["business"]}>
                <WorkingHours />
              </ProtectedRoute>
            }
          />

          {/* BUSINESS APPOINTMENTS */}
          <Route
            path="/business/:businessId/appointments"
            element={
              <ProtectedRoute allowedRoles={["business", "admin"]}>
                <BusinessAppointments />
              </ProtectedRoute>
            }
          />

                    {/* EXPLORE SERVICES */}
          <Route
            path="/explore"
            element={
              <ProtectedRoute allowedRoles={["customer", "business"]}>
                <>
                  <Navbar />
                  <ExploreServices />
                  <Footer />
                </>
              </ProtectedRoute>
            }
          />

          {/* BOOK APPOINTMENT */}
          <Route
            path="/book-appointment/:serviceId"
            element={
              <ProtectedRoute allowedRoles={["customer", "business"]}>
                <>
                  <Navbar />
                  <BookAppointment />
                  <Footer />
                </>
              </ProtectedRoute>
            }
          />

          {/* BUSINESS DASHBOARD */}
          <Route
            path="/business/dashboard"
            element={
              <ProtectedRoute allowedRoles={["business"]}>
                <BusinessDashboard />
              </ProtectedRoute>
            }
          />

          {/* ADMIN DASHBOARD */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* ADMIN BUSINESSES */}
          <Route
            path="/admin/businesses"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <ManageBusinesses />
              </ProtectedRoute>
            }
          />

          {/* ADMIN USERS */}
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <ManageUsers />
              </ProtectedRoute>
            }
          />

          {/* ADMIN APPOINTMENTS */}
          <Route
            path="/admin/appointments"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <ManageAppointments />
              </ProtectedRoute>
            }
          />

          {/* ADMIN ANALYTICS */}
          <Route
            path="/admin/analytics"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <PlatformAnalytics />
              </ProtectedRoute>
            }
          />

          {/* ADMIN SETTINGS */}
          <Route
            path="/admin/settings"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminSettings />
              </ProtectedRoute>
            }
          />

          {/* ADMIN SECURITY */}
          <Route
            path="/admin/security"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Security />
              </ProtectedRoute>
            }
          />

          {/* ADMIN NOTIFICATIONS */}
          <Route
            path="/admin/notifications"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Notifications />
              </ProtectedRoute>
            }
          />

        </Routes>

      </div>

      {/* GLOBAL BOTTOM NAVIGATION */}
      <BottomNavigation />
    </>
  );
}

export default App;
