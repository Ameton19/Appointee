
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Building2, CheckCircle, Clock, Ban } from "lucide-react";

import api from "../../services/api";

interface Business {
  _id: string;
  name: string;
  category: string;
  email?: string;
  phone?: string;
  status: "pending" | "approved" | "suspended";
  createdAt: string;
  owner?: {
    firstName: string;
    lastName: string;
    email: string;
  } | null;
}

function ManageBusinesses() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const fetchBusinesses = async () => {
    try {
      setError("");
      const response = await api.get("/admin/businesses");
      setBusinesses(response.data.businesses);
    } catch (error: any) {
      setError(
        error.response?.data?.message ||
          "Unable to load businesses. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBusinesses();
  }, []);

  const handleStatusChange = async (
    businessId: string,
    status: "approved" | "suspended"
  ) => {
    try {
      setUpdatingId(businessId);
      setError("");

      await api.patch(`/admin/businesses/${businessId}/status`, {
        status,
      });

      await fetchBusinesses();
    } catch (error: any) {
      setError(
        error.response?.data?.message ||
          "Unable to update business status."
      );
    } finally {
      setUpdatingId("");
    }
  };

  const statusStyle = (status: Business["status"]) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-700";
      case "suspended":
        return "bg-red-100 text-red-700";
      default:
        return "bg-orange-100 text-orange-700";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <img
            src="/appointee-logo.jpg"
            alt="Appointee"
            className="h-14 w-auto object-contain"
          />

          <Link
            to="/admin/dashboard"
            className="flex items-center gap-2 text-purple-600 hover:text-purple-800"
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">
        <div className="mb-8">
          <p className="text-purple-600 font-medium mb-2">
            Administration
          </p>
          <h1 className="text-3xl font-bold text-gray-900">
            Manage Businesses
          </h1>
          <p className="text-gray-500 mt-2">
            Review registrations and manage business approvals.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-xl p-10 text-center text-gray-500">
            Loading businesses...
          </div>
        ) : businesses.length === 0 ? (
          <div className="bg-white rounded-xl p-10 text-center">
            <Building2 className="mx-auto text-gray-400 mb-3" size={40} />
            <h2 className="font-semibold text-gray-800">
              No businesses found
            </h2>
            <p className="text-gray-500 mt-2">
              Registered businesses will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {businesses.map((business) => (
              <div
                key={business._id}
                className="bg-white rounded-xl border border-gray-200 p-6"
              >
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      {business.name}
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      {business.category}
                    </p>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${statusStyle(
                      business.status
                    )}`}
                  >
                    {business.status}
                  </span>
                </div>

                <div className="space-y-2 text-sm text-gray-600 mb-5">
                  <p>
                    <strong>Owner:</strong>{" "}
                    {business.owner
                      ? `${business.owner.firstName} ${business.owner.lastName}`
                      : "Unavailable"}
                  </p>
                  <p>
                    <strong>Owner Email:</strong>{" "}
                    {business.owner?.email || "Unavailable"}
                  </p>
                  <p>
                    <strong>Business Email:</strong>{" "}
                    {business.email || "Not provided"}
                  </p>
                  <p>
                    <strong>Phone:</strong>{" "}
                    {business.phone || "Not provided"}
                  </p>
                  <p>
                    <strong>Registered:</strong>{" "}
                    {new Date(business.createdAt).toLocaleDateString("en-NG")}
                  </p>
                </div>

                <div className="flex flex-wrap gap-3 border-t border-gray-100 pt-5">
                  {business.status !== "approved" && (
                    <button
                      onClick={() =>
                        handleStatusChange(business._id, "approved")
                      }
                      disabled={updatingId === business._id}
                      className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50 cursor-pointer"
                    >
                      <CheckCircle size={16} />
                      {updatingId === business._id
                        ? "Updating..."
                        : "Approve"}
                    </button>
                  )}

                  {business.status !== "suspended" && (
                    <button
                      onClick={() =>
                        handleStatusChange(business._id, "suspended")
                      }
                      disabled={updatingId === business._id}
                      className="flex items-center gap-2 bg-red-50 text-red-600 px-4 py-2 rounded-lg hover:bg-red-100 disabled:opacity-50 cursor-pointer"
                    >
                      <Ban size={16} />
                      Suspend
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default ManageBusinesses;
