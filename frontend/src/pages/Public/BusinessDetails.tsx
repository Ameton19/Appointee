
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  MapPin,
  Phone,
  Mail,
  Globe,
  ArrowLeft,
  Loader2,
  Clock,
} from "lucide-react";
import api from "../../services/api";

interface Service {
  _id: string;
  name: string;
  description?: string;
  price: number;
  duration: number;
  isActive: boolean;
}

interface Business {
  _id: string;
  name: string;
  description?: string;
  category: string;
  email?: string;
  phone?: string;
  website?: string;
  logo?: string;
  coverImage?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
  };
}

function BusinessDetails() {
  const { businessId } = useParams();

  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [services, setServices] = useState<Service[]>([]);
const [servicesLoading, setServicesLoading] = useState(true);

  useEffect(() => {
    const fetchBusiness = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          `/business/public/${businessId}`
        );

        setBusiness(response.data.business);
      } catch (err: any) {
        console.error("Business details error:", err);

        setError(
          err.response?.data?.message ||
          "Unable to load business details."
        );
      } finally {
        setLoading(false);
      }
    };

    if (businessId) {
      fetchBusiness();
    }
  }, [businessId]);

  useEffect(() => {
  const fetchServices = async () => {
    try {
      setServicesLoading(true);

      const response = await api.get(
        `/services/business/${businessId}`
      );

      setServices(response.data.services || []);

    } catch (err) {
      console.error("Services loading error:", err);
      setServices([]);
    } finally {
      setServicesLoading(false);
    }
  };

  if (businessId) {
    fetchServices();
  }
}, [businessId]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-purple-600" size={35} />
        <span className="ml-3 text-gray-600">
          Loading business details...
        </span>
      </div>
    );
  }

  if (error || !business) {
    return (
      <div className="min-h-[60vh] px-6 py-20 text-center">
        <h2 className="text-2xl font-bold text-gray-900">
          Business unavailable
        </h2>

        <p className="mt-3 text-gray-500">
          {error || "This business could not be found."}
        </p>

        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-purple-600 px-6 py-3 font-semibold text-white hover:bg-purple-700"
        >
          <ArrowLeft size={18} />
          Back to Home
        </Link>
      </div>
    );
  }

  const address = [
    business.address?.street,
    business.address?.city,
    business.address?.state,
    business.address?.country,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <main className="min-h-screen bg-gray-50">

      {/* Cover Section */}
      <section className="bg-purple-700 px-6 py-16 text-white">
        <div className="mx-auto max-w-7xl">

          <Link
            to="/"
            className="mb-8 inline-flex items-center gap-2 text-purple-100 transition hover:text-white"
          >
            <ArrowLeft size={18} />
            Back to businesses
          </Link>

          <div className="flex flex-col gap-6 md:flex-row md:items-center">

            {business.logo ? (
              <img
                src={business.logo}
                alt={business.name}
                className="h-24 w-24 rounded-2xl border-2 border-white/30 object-cover"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-white text-3xl font-bold text-purple-700">
                {business.name
                  .split(" ")
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((word) => word[0].toUpperCase())
                  .join("")}
              </div>
            )}

            <div>
              <p className="font-semibold text-purple-200">
                {business.category}
              </p>

              <h1 className="mt-2 text-3xl font-extrabold md:text-4xl">
                {business.name}
              </h1>

              <p className="mt-3 flex items-center gap-2 text-purple-100">
                <MapPin size={18} />
                {address || "Location not provided"}
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Business Information */}
      <section className="px-6 py-16">
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-3">

          <div className="space-y-8 md:col-span-2">

            <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
              <h2 className="text-2xl font-bold text-gray-900">
                About this business
              </h2>

              <p className="mt-5 leading-8 text-gray-600">
                {business.description ||
                  "No business description has been provided yet."}
              </p>
            </div>

            
{/* Our Services */}
<div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
  <h2 className="text-2xl font-bold text-gray-900">
    Our Services
  </h2>

  <p className="mt-3 text-gray-500">
    Explore the services offered by this business.
  </p>

  {servicesLoading ? (
    <div className="mt-6 flex items-center gap-3 text-gray-500">
      <Loader2 className="animate-spin text-purple-600" size={22} />
      Loading services...
    </div>
  ) : services.length === 0 ? (
    <div className="mt-6 rounded-xl border border-gray-200 p-8 text-center">
      <p className="font-medium text-gray-700">
        No services available yet.
      </p>
      <p className="mt-2 text-sm text-gray-500">
        This business has not added any active services.
      </p>
    </div>
  ) : (
    <div className="mt-6 grid gap-5 sm:grid-cols-2">
      {services.map((service) => (
        <div
          key={service._id}
          className="rounded-xl border border-gray-200 p-5"
        >
          <h3 className="text-lg font-bold text-gray-900">
            {service.name}
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            {service.description || "No description provided."}
          </p>

          <div className="mt-5 flex items-center justify-between">
            <span className="font-bold text-purple-600">
              ₦{service.price.toLocaleString("en-NG")}
            </span>

            <span className="flex items-center gap-1 text-sm text-gray-500">
              <Clock size={16} />
              {service.duration} mins
            </span>
          </div>
        </div>
      ))}
    </div>
  )}
</div>

          </div>

          {/* Contact Information */}
          <aside className="h-fit rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900">
              Contact Information
            </h2>

            <div className="mt-6 space-y-5">

              {business.phone && (
                <div className="flex items-start gap-3 text-gray-600">
                  <Phone className="mt-1 text-purple-600" size={19} />
                  <span>{business.phone}</span>
                </div>
              )}

              {business.email && (
                <div className="flex items-start gap-3 text-gray-600">
                  <Mail className="mt-1 text-purple-600" size={19} />
                  <span className="break-all">{business.email}</span>
                </div>
              )}

              {business.website && (
                <div className="flex items-start gap-3 text-gray-600">
                  <Globe className="mt-1 text-purple-600" size={19} />
                  <a
                    href={business.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="break-all text-purple-600 hover:underline"
                  >
                    Visit Website
                  </a>
                </div>
              )}

              {!business.phone && !business.email && !business.website && (
                <p className="text-sm text-gray-500">
                  No contact information provided.
                </p>
              )}

            </div>
          </aside>

        </div>
      </section>

    </main>
  );
}

export default BusinessDetails;
