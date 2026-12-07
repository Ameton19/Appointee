
import { useEffect, useState } from "react";
import api from "../../services/api";
import { useNavigate } from "react-router-dom";

import {
  Search,
  MapPin,
  Stethoscope,
  Scissors,
  Dumbbell,
  GraduationCap,
  Home as HomeIcon,
  Camera,
  ArrowRight,
  CalendarCheck,
  ShieldCheck,
  Users,
} from "lucide-react";

const categories = [
  { name: "Healthcare", icon: Stethoscope },
  { name: "Beauty & Spa", icon: Scissors },
  { name: "Fitness", icon: Dumbbell },
  { name: "Education", icon: GraduationCap },
  { name: "Home Services", icon: HomeIcon },
  { name: "Photography", icon: Camera },
];

interface Business {
  _id: string;
  name: string;
  category: string;
  description?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
  };
  logo?: string;
  coverImage?: string;
}

function Home() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  

  // FETCH APPROVED BUSINESSES
  useEffect(() => {
    const fetchBusinesses = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/business/approved");

        setBusinesses(response.data.businesses || []);
      } catch (err) {
        console.error("Failed to fetch businesses:", err);
        setError("Unable to load businesses. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchBusinesses();
  }, []);

  // FILTER BUSINESSES
  const filteredBusinesses = businesses.filter((business) => {
    const matchesSearch =
      business.name.toLowerCase().includes(search.toLowerCase()) ||
      business.category.toLowerCase().includes(search.toLowerCase());

    const businessLocation = [
      business.address?.street,
      business.address?.city,
      business.address?.state,
      business.address?.country,
    ]
      .filter(Boolean)
      .join(", ");

    const matchesLocation = businessLocation
      .toLowerCase()
      .includes(location.toLowerCase());

    const matchesCategory =
      !selectedCategory || business.category === selectedCategory;

    return matchesSearch && matchesLocation && matchesCategory;
  });

  // GENERATE BUSINESS INITIALS
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join("");
  };

  return (
    <main>

      {/* HERO SECTION */}
      <section className="bg-purple-50 px-6 py-20 md:py-28">
        <div className="mx-auto max-w-7xl text-center">

          <span className="inline-flex items-center gap-2 rounded-full bg-purple-100 px-4 py-2 text-sm font-semibold text-purple-700">
            <CalendarCheck size={16} />
            Your time, your schedule
          </span>

          <h1 className="mx-auto mt-7 max-w-4xl text-4xl font-extrabold leading-tight tracking-tight text-gray-900 md:text-6xl">
            Book appointments.
            <span className="block text-purple-600">
              Life made easier.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-gray-600 md:text-lg">
            Discover trusted businesses and service providers around you.
            Find the right service and book your next appointment with ease.
          </p>

          {/* SEARCH BOX */}
          <div className="mx-auto mt-10 grid max-w-4xl gap-3 rounded-2xl bg-white p-4 shadow-xl shadow-purple-100 md:grid-cols-3">

            <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 py-3">
              <Search className="text-purple-600" size={21} />
              <input
                type="text"
                placeholder="Service or business"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 py-3">
              <MapPin className="text-purple-600" size={21} />
              <input
                type="text"
                placeholder="Enter location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>

            <button
              onClick={() => {
                document.getElementById("businesses")?.scrollIntoView({
                  behavior: "smooth",
                });
              }}
              className="flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-6 py-3 font-semibold text-white transition hover:bg-purple-700"
            >
              Find Services
              <ArrowRight size={18} />
            </button>

          </div>

          <p className="mt-5 text-sm text-gray-500">
            Discover services across different industries.
          </p>

        </div>
      </section>

      {/* CATEGORIES SECTION */}
      <section id="categories" className="px-6 py-20">
        <div className="mx-auto max-w-7xl">

          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-semibold text-purple-600">EXPLORE SERVICES</p>
              <h2 className="mt-2 text-3xl font-bold text-gray-900">
                Browse by category
              </h2>
              <p className="mt-2 text-gray-500">
                Find the service you need from our different categories.
              </p>
            </div>

            <button
              onClick={() => {
                setSelectedCategory("");
                document.getElementById("businesses")?.scrollIntoView({
                  behavior: "smooth",
                });
              }}
              className="font-semibold text-purple-600 hover:text-purple-800"
            >
              View all businesses →
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {categories.map((category) => {
              const Icon = category.icon;
              const isSelected = selectedCategory === category.name;

              return (
                <button
                  key={category.name}
                  onClick={() =>
                    setSelectedCategory(
                      isSelected ? "" : category.name
                    )
                  }
                  className={`rounded-2xl border p-6 text-center transition hover:-translate-y-1 hover:border-purple-300 hover:shadow-lg ${
                    isSelected
                      ? "border-purple-600 bg-purple-50"
                      : "border-gray-100 bg-white"
                  }`}
                >
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-100 text-purple-600">
                    <Icon size={27} />
                  </div>

                  <h3 className="text-sm font-semibold text-gray-800">
                    {category.name}
                  </h3>
                </button>
              );
            })}
          </div>

        </div>
      </section>

      {/* FEATURED BUSINESSES */}
      <section id="businesses" className="bg-gray-50 px-6 py-20">
        <div className="mx-auto max-w-7xl">

          <div className="mb-10">
            <p className="font-semibold text-purple-600">DISCOVER</p>
            <h2 className="mt-2 text-3xl font-bold text-gray-900">
              Featured businesses
            </h2>
            <p className="mt-2 text-gray-500">
              Explore service providers you might love.
            </p>
          </div>

          {loading ? (
            <div className="rounded-2xl bg-white p-10 text-center">
              <p className="text-gray-500">Loading businesses...</p>
            </div>
          ) : error ? (
            <div className="rounded-2xl bg-white p-10 text-center">
              <p className="font-semibold text-red-600">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="mt-4 font-semibold text-purple-600"
              >
                Try again
              </button>
            </div>
          ) : filteredBusinesses.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredBusinesses.map((business) => {
                const businessLocation = [
                  business.address?.city,
                  business.address?.state,
                  business.address?.country,
                ]
                  .filter(Boolean)
                  .join(", ");

                return (
                  <div
                    key={business._id}
                    className="overflow-hidden rounded-2xl border border-gray-100 bg-white p-6 transition hover:-translate-y-1 hover:shadow-xl"
                  >
                    <div className="flex items-start justify-between">
                      {business.logo ? (
                        <img
                          src={business.logo}
                          alt={`${business.name} logo`}
                          className="h-14 w-14 rounded-2xl object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-100 text-lg font-bold text-purple-700">
                          {getInitials(business.name)}
                        </div>
                      )}
                    </div>

                    <p className="mt-5 text-sm font-medium text-purple-600">
                      {business.category}
                    </p>

                    <h3 className="mt-2 text-xl font-bold text-gray-900">
                      {business.name}
                    </h3>

                    <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                      <MapPin size={16} />
                      {businessLocation || "Location not provided"}
                    </p>

                    {business.description && (
                      <p className="mt-3 line-clamp-2 text-sm text-gray-500">
                        {business.description}
                      </p>
                    )}

                    <div className="mt-5 border-t border-gray-100 pt-5">
                      <button
                        onClick={() => navigate(`/business/${business._id}`)}
                        className="w-full rounded-xl bg-purple-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-purple-700 cursor-pointer"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl bg-white p-10 text-center">
              <p className="font-semibold text-gray-800">
                No matching businesses found.
              </p>
              <p className="mt-2 text-sm text-gray-500">
                Try another search or select a different category.
              </p>
              <button
                onClick={() => {
                  setSearch("");
                  setLocation("");
                  setSelectedCategory("");
                }}
                className="mt-4 font-semibold text-purple-600"
              >
                Clear filters
              </button>
            </div>
          )}

        </div>
      </section>

      {/* WHY CHOOSE APPOINTEE */}
      <section id="about" className="px-6 py-20">
        <div className="mx-auto max-w-7xl text-center">

          <p className="font-semibold text-purple-600">WHY APPOINTEE?</p>

          <h2 className="mt-2 text-3xl font-bold text-gray-900">
            A smarter way to book
          </h2>

          <p className="mx-auto mt-3 max-w-2xl text-gray-500">
            We make connecting with businesses and managing appointments
            simple, convenient and stress-free.
          </p>

          <div className="mt-12 grid gap-10 md:grid-cols-3">

            <div>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-100 text-purple-600">
                <Search size={30} />
              </div>
              <h3 className="mt-5 text-lg font-bold">Easy Discovery</h3>
              <p className="mt-2 text-sm leading-7 text-gray-500">
                Find businesses and services that match your needs.
              </p>
            </div>

            <div>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-100 text-purple-600">
                <ShieldCheck size={30} />
              </div>
              <h3 className="mt-5 text-lg font-bold">Convenient Booking</h3>
              <p className="mt-2 text-sm leading-7 text-gray-500">
                Manage your appointments from one convenient platform.
              </p>
            </div>

            <div>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-100 text-purple-600">
                <Users size={30} />
              </div>
              <h3 className="mt-5 text-lg font-bold">Multiple Services</h3>
              <p className="mt-2 text-sm leading-7 text-gray-500">
                Discover different businesses and service providers in one place.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="px-6 pb-20">
        <div className="mx-auto max-w-7xl rounded-3xl bg-purple-700 px-8 py-14 text-center text-white md:px-16">
          <h2 className="text-3xl font-bold md:text-4xl">
            Ready to make your next booking?
          </h2>

          <p className="mx-auto mt-4 max-w-xl leading-7 text-purple-100">
            Join Appointee and experience a simpler way to discover services
            and manage your appointments.
          </p>

          <a
            href="/register"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3 font-bold text-purple-700 transition hover:bg-purple-50"
          >
            Get Started
            <ArrowRight size={18} />
          </a>
        </div>
      </section>

    </main>
  );
}

export default Home;