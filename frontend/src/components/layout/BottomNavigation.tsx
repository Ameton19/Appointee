
import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Home,
  Compass,
  CalendarDays,
  LayoutDashboard,
  CircleUserRound,
  X,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

interface Business {
  _id: string;
  name: string;
  logo?: string;
}

function BottomNavigation() {
  const { user, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();

  const [businessLogo, setBusinessLogo] = useState("");
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [showBusinessSelector, setShowBusinessSelector] = useState(false);
  const [loadingBusinesses, setLoadingBusinesses] = useState(false);
  const [selectorError, setSelectorError] = useState("");

  // Load the business owner's logo
  useEffect(() => {
    if (!isAuthenticated || user?.role !== "business") {
      setBusinessLogo("");
      return;
    }

    const fetchBusinessLogo = async () => {
      try {
        const response = await api.get("/business/my-businesses");

        const loadedBusinesses: Business[] =
          response.data.businesses ||
          response.data.data ||
          [];

        const businessWithLogo = loadedBusinesses.find(
          (business) => business.logo
        );

        setBusinessLogo(businessWithLogo?.logo || "");
      } catch (error) {
        console.error("Unable to load business logo:", error);
      }
    };

    fetchBusinessLogo();
  }, [isAuthenticated, user?._id, user?.role]);

  const dashboardPath =
    user?.role === "customer"
      ? "/customer/dashboard"
      : user?.role === "business"
      ? "/business/dashboard"
      : user?.role === "admin"
      ? "/admin/dashboard"
      : "/login";

const appointmentsPath =
  user?.role === "customer"
    ? "/customer/appointments"
    : user?.role === "business"
    ? "/business/my-businesses"
    : user?.role === "admin"
    ? "/admin/appointments"
    : "/login";

  const handleAppointments = async () => {
    if (loading) return;

    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    // Customers and admins go directly to their appointments pages
    if (user?.role !== "business") {
      navigate(appointmentsPath);
      return;
    }

    // Business owners choose which business to manage
    try {
      setLoadingBusinesses(true);
      setSelectorError("");

      const response = await api.get("/business/my-businesses");

      const loadedBusinesses: Business[] =
        response.data.businesses ||
        response.data.data ||
        [];

      setBusinesses(loadedBusinesses);

      if (loadedBusinesses.length === 0) {
        navigate("/business/my-businesses");
      } else if (loadedBusinesses.length === 1) {
        navigate(
          `/business/${loadedBusinesses[0]._id}/appointments`
        );
      } else {
        setShowBusinessSelector(true);
      }
    } catch (error) {
      console.error("Unable to load businesses:", error);
      setSelectorError(
        "Unable to load your businesses. Please try again."
      );
      setShowBusinessSelector(true);
    } finally {
      setLoadingBusinesses(false);
    }
  };

  const handleProtectedNavigation = (path: string) => {
    if (loading) return;

    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    navigate(path);
  };

  const navItems = [
    {
      label: "Home",
      icon: Home,
      path: "/",
      protected: false,
    },
    {
      label: "Explore",
      icon: Compass,
      path: "/explore",
      protected: false,
    },
    {
      label: "Appointments",
      icon: CalendarDays,
      path: appointmentsPath,
      protected: true,
    },
    {
      label: "Dashboard",
      icon: LayoutDashboard,
      path: dashboardPath,
      protected: true,
    },
    {
      label: "Account",
      icon: CircleUserRound,
      path: "/account",
      protected: true,
    },
  ];

  return (
    <>
      {/* Business selector */}
      {showBusinessSelector && (
        <div className="fixed inset-0 z-[200] flex items-end justify-center bg-black/50 p-4 sm:items-center">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Select a Business
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Choose which business appointments you want to manage.
                </p>
              </div>

              <button
                onClick={() => setShowBusinessSelector(false)}
                className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            {selectorError && (
              <p className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {selectorError}
              </p>
            )}

            {loadingBusinesses ? (
              <p className="py-6 text-center text-sm text-gray-500">
                Loading your businesses...
              </p>
            ) : (
              <div className="space-y-3">
                {businesses.map((business) => (
                  <button
                    key={business._id}
                    onClick={() => {
                      setShowBusinessSelector(false);
                      navigate(
                        `/business/${business._id}/appointments`
                      );
                    }}
                    className="flex w-full items-center gap-3 rounded-xl border border-gray-200 p-4 text-left transition hover:border-purple-500 hover:bg-purple-50"
                  >
                    {business.logo ? (
                      <img
                        src={business.logo}
                        alt={business.name}
                        className="h-11 w-11 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-purple-100 text-purple-700">
                        <LayoutDashboard size={20} />
                      </div>
                    )}

                    <span className="font-semibold text-gray-800">
                      {business.name}
                    </span>
                  </button>
                ))}

                {businesses.length === 0 && !selectorError && (
                  <p className="py-4 text-center text-sm text-gray-500">
                    No businesses found.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bottom navigation */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-[100] border-t border-gray-200 bg-white shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
        style={{
          paddingBottom: "env(safe-area-inset-bottom)",
        }}
      >
        <div className="mx-auto grid max-w-3xl grid-cols-5 px-2 pt-2 pb-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isAccount = item.label === "Account";
            const isAppointments = item.label === "Appointments";

            return (
              <NavLink
                key={item.label}
                to={item.path}
                onClick={(event) => {
                  if (isAppointments) {
                    event.preventDefault();
                    handleAppointments();
                    return;
                  }

                  if (item.protected && !isAuthenticated) {
                    event.preventDefault();
                    handleProtectedNavigation("/login");
                    return;
                  }

                  if (loading && item.protected) {
                    event.preventDefault();
                  }
                }}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-1 rounded-xl py-2 transition ${
                    isActive
                      ? "text-purple-700"
                      : "text-gray-500 hover:text-purple-600"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isAccount &&
                    isAuthenticated &&
                    user?.role === "business" &&
                    businessLogo ? (
                      <img
                        src={businessLogo}
                        alt="Business logo"
                        className={`h-6 w-6 rounded-full object-cover ${
                          isActive
                            ? "ring-2 ring-purple-600 ring-offset-2"
                            : ""
                        }`}
                      />
                    ) : isAccount &&
                      isAuthenticated &&
                      user?.profileImage ? (
                      <img
                        src={user.profileImage}
                        alt="Profile"
                        className="h-6 w-6 rounded-full object-cover"
                      />
                    ) : (
                      <Icon
                        size={23}
                        strokeWidth={isActive ? 2.5 : 1.8}
                      />
                    )}

                    <span
                      className={`text-[10px] sm:text-xs ${
                        isActive ? "font-bold" : "font-medium"
                      }`}
                    >
                      {item.label}
                    </span>

                    {isActive && (
                      <span className="h-1 w-1 rounded-full bg-purple-600" />
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </>
  );
}

export default BottomNavigation;
