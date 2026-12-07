import { Routes, Route } from "react-router-dom";

import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";

import Home from "./pages/Home/Home";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import ForgotPassword from "./pages/Auth/ForgotPassword";
import ResetPassword from "./pages/Auth/ResetPassword";

import ProtectedRoute from "./components/common/ProtectedRoute";
import CustomerDashboard from "./pages/Customer/CustomerDashboard";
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

function App() {
  return (
    <Routes>
      {/* Homepage */}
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

      {/* Public Business Details Page */}
  <Route
    path="/business/:businessId"
    element={
      <>
        <Navbar />
        <BusinessDetails />
        <Footer />
      </>
    }
  />
  
      {/* Authentication */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />

      {/* Customer Dashboard */}
      <Route
        path="/customer/dashboard"
        element={
          <ProtectedRoute allowedRoles={["customer"]}>
            <CustomerDashboard />
          </ProtectedRoute>
        }
      />

      <Route
  path="/business/register"
  element={
    <ProtectedRoute allowedRoles={["business"]}>
      <RegisterBusiness />
    </ProtectedRoute>
  }
/>

      <Route
        path="/business/my-businesses"
       element={
      <ProtectedRoute allowedRoles={["business"]}>
      <MyBusinesses />
      </ProtectedRoute>
      }
      />

      <Route
       path="/business/:businessId/services"
      element={
      <ProtectedRoute allowedRoles={["business"]}>
      <ManageServices />
      </ProtectedRoute>
      }
      />

      <Route
      path="/business/:businessId/working-hours"
      element={
      <ProtectedRoute allowedRoles={["business"]}>
      <WorkingHours />
      </ProtectedRoute>
      }
      />

      <Route
  path="/business/:businessId/appointments"
  element={
    <ProtectedRoute allowedRoles={["business", "admin"]}>
      <BusinessAppointments />
    </ProtectedRoute>
  }
/>

{/* Explore Services */}
<Route
  path="/explore"
  element={
    <ProtectedRoute allowedRoles={["customer"]}>
      <>
        <Navbar />
        <ExploreServices />
        <Footer />
      </>
    </ProtectedRoute>
  }
/>

{/* Book Appointment */}
<Route
  path="/book-appointment/:serviceId"
  element={
    <ProtectedRoute allowedRoles={["customer"]}>
      <>
        <Navbar />
        <BookAppointment />
        <Footer />
      </>
    </ProtectedRoute>
  }
/>

      {/* Business Dashboard */}
      <Route
        path="/business/dashboard"
        element={
          <ProtectedRoute allowedRoles={["business"]}>
            <BusinessDashboard />
          </ProtectedRoute>
        }
      />

      {/* Admin Dashboard */}
<Route
  path="/admin/dashboard"
  element={
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminDashboard />
    </ProtectedRoute>
  }
/>

<Route
  path="/admin/businesses"
  element={
    <ProtectedRoute allowedRoles={["admin"]}>
      <ManageBusinesses />
    </ProtectedRoute>
  }
/>

<Route
  path="/admin/users"
  element={
    <ProtectedRoute allowedRoles={["admin"]}>
      <ManageUsers />
    </ProtectedRoute>
  }
/>

<Route
  path="/admin/appointments"
  element={
    <ProtectedRoute allowedRoles={["admin"]}>
      <ManageAppointments />
    </ProtectedRoute>
  }
/>

<Route
  path="/admin/analytics"
  element={
    <ProtectedRoute allowedRoles={["admin"]}>
      <PlatformAnalytics />
    </ProtectedRoute>
  }
/>

{/* Admin Settings */}
<Route
  path="/admin/settings"
  element={
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminSettings />
    </ProtectedRoute>
  }
/>

<Route
  path="/admin/security"
  element={
    <ProtectedRoute allowedRoles={["admin"]}>
      <Security />
    </ProtectedRoute>
  }
/>

<Route
  path="/admin/notifications"
  element={
    <ProtectedRoute allowedRoles={["admin"]}>
      <Notifications />
    </ProtectedRoute>
  }
/>
    </Routes>
  );
}

export default App;