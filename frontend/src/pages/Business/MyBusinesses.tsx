
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  ArrowLeft,
  Building2,
  MapPin,
  Plus,
  RefreshCw,
} from "lucide-react";
import api from "../../services/api";

interface Business {
  _id: string;
  name: string;
  description?: string;
  category: string;
  email?: string;
  phone?: string;
  website?: string;
  address?: string | {
  street?: string;
  city?: string;
  state?: string;
  country?: string;
};
  status: "pending" | "approved" | "suspended";
  isVerified: boolean;
}

function MyBusinesses() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBusinesses = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/business/my-businesses");

      setBusinesses(response.data.businesses || []);
    } catch (error: any) {
      setError(
        error.response?.data?.message ||
          "Unable to load your businesses. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBusinesses();
  }, []);

  const statusStyle = (status: Business["status"]) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-700";

      case "pending":
        return "bg-yellow-100 text-yellow-700";

      case "suspended":
        return "bg-red-100 text-red-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-purple-600 text-white p-2 rounded-lg">
              <CalendarDays size={23} />
            </div>

            <span className="text-xl font-bold text-gray-900">
              Appointee
            </span>
          </Link>

          <Link
            to="/business/dashboard"
            className="flex items-center gap-2 text-gray-600 hover:text-purple-600"
          >
            <ArrowLeft size={18} />
            Dashboard
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <p className="text-purple-600 font-medium mb-2">
              Business Management
            </p>

            <h1 className="text-3xl font-bold text-gray-900">
              My Businesses
            </h1>

            <p className="text-gray-500 mt-2">
              View and manage all your registered businesses.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={fetchBusinesses}
              disabled={loading}
              className="flex items-center justify-center gap-2 border border-gray-300 bg-white px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw size={18} />
              Refresh
            </button>

            <Link
              to="/business/register"
              className="flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-3 rounded-lg cursor-pointer"
            >
              <Plus size={18} />
              Add Business
            </Link>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-lg mb-6">
            <p>{error}</p>

            <button
              type="button"
              onClick={fetchBusinesses}
              className="underline mt-2 cursor-pointer"
            >
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <p className="text-purple-600 font-medium">
              Loading your businesses...
            </p>
          </div>
        ) : businesses.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <div className="bg-purple-100 text-purple-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5">
              <Building2 size={30} />
            </div>

            <h2 className="text-xl font-bold text-gray-900">
              No Businesses Yet
            </h2>

            <p className="text-gray-500 mt-2 mb-6">
              You haven't registered any businesses on Appointee yet.
            </p>

            <Link
              to="/business/register"
              className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg cursor-pointer"
            >
              <Plus size={18} />
              Register Your First Business
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <p className="text-gray-600">
                You have{" "}
                <span className="font-bold text-gray-900">
                  {businesses.length}
                </span>{" "}
                registered business
                {businesses.length !== 1 ? "es" : ""}.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {businesses.map((business) => (
                <div
                  key={business._id}
                  className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition"
                >
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="bg-purple-100 text-purple-600 p-3 rounded-lg">
                      <Building2 size={25} />
                    </div>

                    <span
                      className={`text-xs font-semibold px-3 py-1 rounded-full capitalize ${statusStyle(
                        business.status
                      )}`}
                    >
                      {business.status}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold text-gray-900">
                    {business.name}
                  </h2>

                  <p className="text-purple-600 text-sm font-medium mt-1">
                    {business.category}
                  </p>

                  <p className="text-gray-500 text-sm mt-3 line-clamp-3">
                    {business.description ||
                      "No business description provided."}
                  </p>

                   {business.address && (
                 <div className="flex items-start gap-2 mt-4 text-gray-500 text-sm">
                <MapPin size={17} className="shrink-0 mt-0.5" />

                <span>
                {typeof business.address === "string"
                ? business.address
                    : [
                    business.address.street,
                    business.address.city,
                    business.address.state,
                    business.address.country,
                    ]
                    .filter(Boolean)
                    .join(", ")}
                    </span>
                    </div>
                    )}

                   <div className="border-t border-gray-200 mt-5 pt-4">
                    <p
                        className={`text-sm font-medium ${
                        business.isVerified
                        ? "text-green-600"
                        : "text-gray-500"
                      }`}
                >
                        {business.isVerified
                            ? "Verified Business"
                            : "Not Yet Verified"}
                    </p>

                    <Link
                    to={`/business/${business._id}/services`}
                    className="mt-4 w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-3 rounded-lg transition"
                    >
                    Manage Services
                    </Link>
                    </div>

                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default MyBusinesses;
