
import { useEffect, useState } from "react";
import {
  Search,
  MapPin,
  Clock,
  Loader2,
  Building2,
  CalendarCheck,
  RefreshCw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

interface Service {
  _id: string;
  name: string;
  description?: string;
  price: number;
  duration: number;
  business: {
    _id: string;
    name: string;
    category: string;
    logo?: string;
    address?: {
      city?: string;
      state?: string;
    };
  };
}

function ExploreServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const navigate = useNavigate();

  const fetchServices = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/services/explore");
      setServices(response.data.services || []);
    } catch (err) {
      console.error("Explore services error:", err);
      setError("Unable to load available services. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const filteredServices = services.filter((service) => {
    const searchText = [
      service.name,
      service.description,
      service.business?.name,
      service.business?.category,
      service.business?.address?.city,
      service.business?.address?.state,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return searchText.includes(search.toLowerCase());
  });

  const handleBooking = (serviceId: string) => {
    if (!serviceId) return;

    navigate(`/book-appointment/${serviceId}`);
  };

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 pb-28 sm:px-6">
      <div className="mx-auto max-w-7xl">

        <div className="mb-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-purple-100 px-4 py-2 text-sm font-semibold text-purple-700">
            <Building2 size={16} />
            Discover businesses
          </span>

          <h1 className="mt-5 text-3xl font-bold text-gray-900 sm:text-4xl">
            Explore Services
          </h1>

          <p className="mt-3 max-w-2xl text-gray-500">
            Discover registered businesses, compare their services and prices,
            and book your next appointment with ease.
          </p>
        </div>

        <div className="relative mb-8 max-w-2xl">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            size={20}
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search services, businesses, categories or locations..."
            className="w-full rounded-2xl border border-gray-200 bg-white py-4 pl-12 pr-4 shadow-sm outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
          />
        </div>

        {!loading && !error && (
          <div className="mb-6 flex items-center justify-between">
            <p className="text-sm text-gray-500">
              <span className="font-bold text-gray-900">
                {filteredServices.length}
              </span>{" "}
              {filteredServices.length === 1 ? "service" : "services"} available
            </p>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <Loader2 className="animate-spin text-purple-600" size={40} />
            <p className="mt-4 text-gray-500">Loading available services...</p>
          </div>
        ) : error ? (
          <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
            <p className="text-gray-700">{error}</p>

            <button
              onClick={fetchServices}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-purple-600 px-6 py-3 font-semibold text-white hover:bg-purple-700"
            >
              <RefreshCw size={17} />
              Try Again
            </button>
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
            <Building2 className="mx-auto text-gray-300" size={45} />

            <h2 className="mt-4 text-xl font-semibold text-gray-800">
              {search ? "No matching services found" : "No services available yet"}
            </h2>

            <p className="mt-2 text-gray-500">
              {search
                ? "Try a different business name, service or location."
                : "Registered businesses will display their available services here."}
            </p>

            {search && (
              <button
                onClick={() => setSearch("")}
                className="mt-5 font-semibold text-purple-600 hover:text-purple-700"
              >
                Clear Search
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredServices.map((service) => (
              <div
                key={service._id}
                className="flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700">
                    {service.business?.category || "General"}
                  </span>

                  <CalendarCheck className="text-purple-500" size={21} />
                </div>

                <h2 className="mt-5 text-xl font-bold text-gray-900">
                  {service.name}
                </h2>

                <p className="mt-2 min-h-10 text-sm leading-6 text-gray-500">
                  {service.description || "Contact this business for more information about this service."}
                </p>

                <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
                  <MapPin size={16} className="shrink-0" />

                  <span>
                    {[
                      service.business?.address?.city,
                      service.business?.address?.state,
                    ]
                      .filter(Boolean)
                      .join(", ") || "Location not provided"}
                  </span>
                </div>

                <div className="mt-5 flex items-center justify-between border-b border-gray-100 pb-5">
                  <span className="text-xl font-bold text-purple-600">
                    ₦{Number(service.price).toLocaleString("en-NG")}
                  </span>

                  <span className="flex items-center gap-1 text-sm text-gray-500">
                    <Clock size={16} />
                    {service.duration} mins
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  {service.business?.logo ? (
                    <img
                      src={service.business.logo}
                      alt={service.business.name}
                      className="h-11 w-11 rounded-full border border-gray-100 object-cover"
                    />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-purple-100 text-purple-700">
                      <Building2 size={21} />
                    </div>
                  )}

                  <div className="min-w-0">
                    <p className="truncate font-semibold text-gray-900">
                      {service.business?.name || "Registered Business"}
                    </p>
                    <p className="text-xs text-gray-500">
                      Service provider
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <button
                    onClick={() =>
                      navigate(`/business/${service.business._id}`)
                    }
                    disabled={!service.business?._id}
                    className="rounded-xl border border-purple-600 px-3 py-3 text-sm font-semibold text-purple-600 transition hover:bg-purple-50 disabled:opacity-50"
                  >
                    View Business
                  </button>

                  <button
                    onClick={() => handleBooking(service._id)}
                    className="flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-3 py-3 text-sm font-semibold text-white transition hover:bg-purple-700"
                  >
                    <CalendarCheck size={17} />
                    Book Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default ExploreServices;
