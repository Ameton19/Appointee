
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Clock, Save } from "lucide-react";
import api from "../../services/api";

interface DaySchedule {
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}

interface Business {
  _id: string;
  name: string;
}

type WeeklyHours = Record<string, DaySchedule>;

const days = [
  { key: "monday", label: "Monday" },
  { key: "tuesday", label: "Tuesday" },
  { key: "wednesday", label: "Wednesday" },
  { key: "thursday", label: "Thursday" },
  { key: "friday", label: "Friday" },
  { key: "saturday", label: "Saturday" },
  { key: "sunday", label: "Sunday" },
];

const defaultHours: WeeklyHours = {
  monday: { isOpen: true, openTime: "09:00", closeTime: "18:00" },
  tuesday: { isOpen: true, openTime: "09:00", closeTime: "18:00" },
  wednesday: { isOpen: true, openTime: "09:00", closeTime: "18:00" },
  thursday: { isOpen: true, openTime: "09:00", closeTime: "18:00" },
  friday: { isOpen: true, openTime: "09:00", closeTime: "18:00" },
  saturday: { isOpen: true, openTime: "10:00", closeTime: "16:00" },
  sunday: { isOpen: false, openTime: "09:00", closeTime: "18:00" },
};

const WorkingHours = () => {
  const { businessId } = useParams();

  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [selectedBusinessId, setSelectedBusinessId] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [weeklyHours, setWeeklyHours] =
    useState<WeeklyHours>(defaultHours);
  const [timezone, setTimezone] = useState("Africa/Lagos");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadWorkingHours = async (id: string) => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const response = await api.get(`/availability/${id}`);

      setBusinessName(response.data.businessName);

      const savedHours = response.data.weeklyHours || {};

      const updatedHours = { ...defaultHours };

      days.forEach(({ key }) => {
        if (savedHours[key]) {
          updatedHours[key] = {
            isOpen: savedHours[key].isOpen,
            openTime: savedHours[key].openTime || "09:00",
            closeTime: savedHours[key].closeTime || "18:00",
          };
        }
      });

      setWeeklyHours(updatedHours);
      setTimezone(response.data.timezone || "Africa/Lagos");
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Failed to load working hours."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadBusinesses = async () => {
      try {
        const response = await api.get("/business/my-businesses");

        const myBusinesses: Business[] =
          response.data.businesses || [];

        setBusinesses(myBusinesses);

        if (myBusinesses.length === 0) {
          setError("You have not registered a business yet.");
          setLoading(false);
          return;
        }

        const selectedBusiness = businessId
          ? myBusinesses.find((business) => business._id === businessId)
          : myBusinesses[0];

        if (!selectedBusiness) {
          setError("The selected business could not be found.");
          setLoading(false);
          return;
        }

        setSelectedBusinessId(selectedBusiness._id);
        await loadWorkingHours(selectedBusiness._id);
      } catch (err: any) {
        setError(
          err.response?.data?.message ||
            "Failed to retrieve your businesses."
        );
        setLoading(false);
      }
    };

    loadBusinesses();
  }, [businessId]);

  const handleBusinessChange = async (id: string) => {
    setSelectedBusinessId(id);
    await loadWorkingHours(id);
  };

  const handleDayToggle = (day: string) => {
    setWeeklyHours((previous) => ({
      ...previous,
      [day]: {
        ...previous[day],
        isOpen: !previous[day].isOpen,
      },
    }));
  };

  const handleTimeChange = (
    day: string,
    field: "openTime" | "closeTime",
    value: string
  ) => {
    setWeeklyHours((previous) => ({
      ...previous,
      [day]: {
        ...previous[day],
        [field]: value,
      },
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      for (const { key, label } of days) {
        const schedule = weeklyHours[key];

        if (
          schedule.isOpen &&
          schedule.openTime >= schedule.closeTime
        ) {
          setError(
            `${label}: closing time must be later than opening time.`
          );
          setSaving(false);
          return;
        }
      }

      await api.put(`/availability/${selectedBusinessId}`, {
        weeklyHours,
        timezone,
      });

      setSuccess("Working hours saved successfully!");
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Failed to save working hours."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading working hours...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="max-w-4xl mx-auto">

        <Link
          to="/business/dashboard"
          className="inline-flex items-center gap-2 text-purple-600 hover:text-purple-800 mb-6"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">

          <div className="flex items-center gap-3 mb-2">
            <div className="bg-purple-100 text-purple-600 p-3 rounded-xl">
              <Clock size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Working Hours
              </h1>
              <p className="text-sm text-gray-500">
                Manage when your business is available for appointments.
              </p>
            </div>
          </div>

          {businesses.length > 1 && (
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Business
              </label>

              <select
                value={selectedBusinessId}
                onChange={(e) => handleBusinessChange(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-purple-500"
              >
                {businesses.map((business) => (
                  <option key={business._id} value={business._id}>
                    {business.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="mt-6 mb-5">
            <h2 className="text-lg font-semibold text-gray-900">
              {businessName || "Business Schedule"}
            </h2>
            <p className="text-sm text-gray-500">
              Set your opening and closing times for each day.
            </p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-3 mb-4 text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-50 text-green-700 border border-green-200 rounded-lg p-3 mb-4 text-sm">
              {success}
            </div>
          )}

          <div className="space-y-4">
            {days.map(({ key, label }) => {
              const schedule = weeklyHours[key];

              return (
                <div
                  key={key}
                  className="border border-gray-200 rounded-xl p-4"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

                    <div className="flex items-center justify-between md:w-40">
                      <span className="font-medium text-gray-800">
                        {label}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleDayToggle(key)}
                        className={`relative w-12 h-6 rounded-full transition ${
                          schedule.isOpen
                            ? "bg-purple-600"
                            : "bg-gray-300"
                        }`}
                        aria-label={`Toggle ${label}`}
                        aria-pressed={schedule.isOpen}
                      >
                        <span
                          className={`absolute top-1 w-4 h-4 bg-white rounded-full transition ${
                            schedule.isOpen
                              ? "left-7"
                              : "left-1"
                          }`}
                        />
                      </button>
                    </div>

                    {schedule.isOpen ? (
                      <div className="flex flex-wrap items-center gap-3">
                        <div>
                          <label className="block text-xs text-gray-500 mb-1">
                            Opening time
                          </label>
                          <input
                            type="time"
                            value={schedule.openTime}
                            onChange={(e) =>
                              handleTimeChange(
                                key,
                                "openTime",
                                e.target.value
                              )
                            }
                            className="border border-gray-300 rounded-lg px-3 py-2"
                          />
                        </div>

                        <span className="text-gray-400 mt-5">
                          to
                        </span>

                        <div>
                          <label className="block text-xs text-gray-500 mb-1">
                            Closing time
                          </label>
                          <input
                            type="time"
                            value={schedule.closeTime}
                            onChange={(e) =>
                              handleTimeChange(
                                key,
                                "closeTime",
                                e.target.value
                              )
                            }
                            className="border border-gray-300 rounded-lg px-3 py-2"
                          />
                        </div>
                      </div>
                    ) : (
                      <span className="text-sm font-medium text-gray-400">
                        Closed
                      </span>
                    )}

                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Business Timezone
            </label>

            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="Africa/Lagos">
                Africa/Lagos (West Africa Time)
              </option>
              <option value="Europe/London">
                Europe/London
              </option>
              <option value="America/New_York">
                America/New_York
              </option>
              <option value="Asia/Dubai">
                Asia/Dubai
              </option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving || !selectedBusinessId}
            className="w-full mt-8 bg-purple-600 hover:bg-purple-700 disabled:opacity-60 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2 transition"
          >
            <Save size={19} />
            {saving ? "Saving..." : "Save Working Hours"}
          </button>

        </div>
      </div>
    </div>
  );
};

export default WorkingHours;
