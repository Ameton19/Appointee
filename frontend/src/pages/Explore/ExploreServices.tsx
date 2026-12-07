
import { useEffect, useState } from "react";
import { Search, MapPin, Clock, Loader2 } from "lucide-react";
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
    address?: {
      city?: string;
      state?: string;
    };
  };
}

function ExploreServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await api.get("/services/explore");
        setServices(response.data.services || []);
      } catch (error) {
        console.error("Explore services error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  const filteredServices = services.filter((service) =>
    `${service.name} ${service.business?.name} ${service.business?.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12">
      <div className="mx-auto max-w-7xl">

        <div className="mb-10">
          <h1 className="text-3xl font-bold text-gray-900">
            Explore Services
          </h1>
          <p className="mt-2 text-gray-500">
            Discover services and find the right business for your needs.
          </p>
        </div>

        <div className="relative mb-10 max-w-xl">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            size={20}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search services or businesses..."
            className="w-full rounded-xl border border-gray-200 bg-white py-4 pl-12 pr-4 outline-none focus:border-purple-500"
          />
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-purple-600" size={35} />
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
            <h2 className="text-xl font-semibold text-gray-800">
              No services found
            </h2>
            <p className="mt-2 text-gray-500">
              Try another search or check back later.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredServices.map((service) => (
              <div
                key={service._id}
                className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700">
                  {service.business?.category}
                </span>

                <h2 className="mt-5 text-xl font-bold text-gray-900">
                  {service.name}
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                  {service.description || "No description provided."}
                </p>

                <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
                  <MapPin size={16} />
                  {[
                    service.business?.address?.city,
                    service.business?.address?.state,
                  ].filter(Boolean).join(", ") || "Location not provided"}
                </div>

                <div className="mt-5 flex items-center justify-between">
                  <span className="text-lg font-bold text-purple-600">
                    ₦{service.price.toLocaleString("en-NG")}
                  </span>

                  <span className="flex items-center gap-1 text-sm text-gray-500">
                    <Clock size={16} />
                    {service.duration} mins
                  </span>
                </div>

                <div className="mt-5 border-t border-gray-100 pt-4">
                  <p className="font-semibold text-gray-800">
                    {service.business?.name}
                  </p>

                  <div className="mt-4 flex gap-3">
  <button
    onClick={() =>
      navigate(`/business/${service.business._id}`)
    }
    className="flex-1 rounded-xl border border-purple-600 py-3 font-semibold text-purple-600 transition hover:bg-purple-50"
  >
    View Business
  </button>

  <button
    onClick={() =>
      navigate(`/book-appointment/${service._id}`)
    }
    className="flex-1 rounded-xl bg-purple-600 py-3 font-semibold text-white transition hover:bg-purple-700"
  >
    Book Now
  </button>
</div>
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
